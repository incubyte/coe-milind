import type { SQSBatchItemFailure, SQSEvent, SQSRecord } from 'aws-lambda'
import type { Browser, Page } from '@playwright/test'

export type RunResult = { passed: boolean; source: 'stored' | 'generated'; costUsd: number }

export type SavedPage = { url: string; html: string }

export type GenerateScript = (savedPage: SavedPage, requestId: string) => Promise<{ script: string; costUsd: number }>

type Dependencies = {
    scriptStore: Map<string, string>
    resultStore: Map<string, RunResult>
    browser: Pick<Browser, 'newPage'>
    generateScript: GenerateScript
}

type ScriptFunction = (page: Page) => Promise<void>

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor as new (...args: string[]) => ScriptFunction

export function createHandler({ scriptStore, resultStore, browser, generateScript }: Dependencies) {
    return async (event: SQSEvent) => {
        const batchItemFailures: SQSBatchItemFailure[] = []

        for (const record of event.Records) {
            try {
                await handleRecord(record)
            } catch {
                batchItemFailures.push({ itemIdentifier: record.messageId })
            }
        }

        return { batchItemFailures }
    }

    async function handleRecord(record: SQSRecord) {
        const { requestId, portalId, url } = JSON.parse(record.body)
        if (resultStore.has(requestId)) {
            return
        }

        const page = await browser.newPage()
        try {
            await page.goto(url)

            let script = scriptStore.get(portalId)
            let source: RunResult['source'] = 'stored'
            let costUsd = 0
            if (script === undefined) {
                const generation = await generateScript({ url, html: await page.content() }, requestId)
                script = generation.script
                source = 'generated'
                costUsd = generation.costUsd
                scriptStore.set(portalId, script)
            }

            await new AsyncFunction('page', script)(page)
            const passed = await page.getByRole('heading', { name: 'Eligibility check' }).isVisible()
            resultStore.set(requestId, { passed, source, costUsd })
        } finally {
            await page.close()
        }
    }
}
