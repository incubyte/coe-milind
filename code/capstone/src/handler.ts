import type { SQSBatchItemFailure, SQSEvent } from 'aws-lambda'
import type { Browser, Page } from '@playwright/test'

export type RunResult = { passed: boolean; source: 'stored'; costUsd: number }

type Dependencies = {
    scriptStore: Map<string, string>
    resultStore: Map<string, RunResult>
    browser: Browser
}

type ScriptFunction = (page: Page) => Promise<void>

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor as new (...args: string[]) => ScriptFunction

export function createHandler({ scriptStore, resultStore, browser }: Dependencies) {
    return async (event: SQSEvent) => {
        const batchItemFailures: SQSBatchItemFailure[] = []

        for (const record of event.Records) {
            const { requestId, portalId, url } = JSON.parse(record.body)
            const script = scriptStore.get(portalId) as string

            const page = await browser.newPage()
            try {
                await page.goto(url)
                await new AsyncFunction('page', script)(page)
                const passed = await page.getByRole('heading', { name: 'Eligibility check' }).isVisible()
                resultStore.set(requestId, { passed, source: 'stored', costUsd: 0 })
            } finally {
                await page.close()
            }
        }

        return { batchItemFailures }
    }
}
