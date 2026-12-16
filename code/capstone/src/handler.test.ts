import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { readFile } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import type { SQSEvent, SQSRecord } from 'aws-lambda'
import { chromium, type Browser } from '@playwright/test'
import { createHandler, type RunResult } from './handler.ts'

const fixturesDir = new URL('../fixtures/', import.meta.url)

const loginScript = `
  await page.getByLabel('Username').fill('frontdesk');
  await page.getByLabel('Password').fill('Test-1234');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/eligibility.html');
`

function sqsEvent(...bodies: object[]): SQSEvent {
    return {
        Records: bodies.map((body, i) => ({ messageId: `msg-${i + 1}`, body: JSON.stringify(body) }) as SQSRecord),
    }
}

async function neverGenerate(): Promise<never> {
    throw new Error('should not ask the model for a script')
}

describe('handler', () => {
    let portal: Server
    let portalUrl: string
    let browser: Browser

    beforeAll(async () => {
        portal = createServer(async (request, response) => {
            try {
                const file = await readFile(new URL(`.${request.url}`, fixturesDir))
                response.writeHead(200, { 'Content-Type': 'text/html' }).end(file)
            } catch {
                response.writeHead(404).end()
            }
        })
        await new Promise<void>((resolve) => portal.listen(0, resolve))
        portalUrl = `http://localhost:${(portal.address() as AddressInfo).port}`
        browser = await chromium.launch()
    })

    afterAll(async () => {
        await browser?.close()
        portal?.close()
    })

    it('should run a stored script against the fixture portal', async () => {
        const scriptStore = new Map([['portal-a', loginScript]])
        const resultStore = new Map<string, RunResult>()
        const handler = createHandler({ scriptStore, resultStore, browser, generateScript: neverGenerate })

        const reply = await handler(sqsEvent({ requestId: 'R1', portalId: 'portal-a', url: `${portalUrl}/login.html` }))

        expect(reply).toEqual({ batchItemFailures: [] })
        expect(resultStore.get('R1')).toEqual({ passed: true, source: 'stored', costUsd: 0 })
    })

    it('should generate and store a script when none is stored', async () => {
        const scriptStore = new Map<string, string>()
        const resultStore = new Map<string, RunResult>()
        const generateScript = async () => ({ script: loginScript, costUsd: 0.0006 })
        const handler = createHandler({ scriptStore, resultStore, browser, generateScript })

        await handler(sqsEvent({ requestId: 'R2', portalId: 'portal-b', url: `${portalUrl}/login.html` }))

        expect(resultStore.get('R2')).toEqual({ passed: true, source: 'generated', costUsd: 0.0006 })
        expect(scriptStore.get('portal-b')).toBe(loginScript)
    })

    it('should not run a repeated request twice', async () => {
        const earlierResult: RunResult = { passed: true, source: 'generated', costUsd: 0.0006 }
        const resultStore = new Map([['R3', earlierResult]])
        const handler = createHandler({ scriptStore: new Map(), resultStore, browser, generateScript: neverGenerate })

        const reply = await handler(sqsEvent({ requestId: 'R3', portalId: 'portal-c', url: `${portalUrl}/login.html` }))

        expect(reply).toEqual({ batchItemFailures: [] })
        expect(resultStore.get('R3')).toBe(earlierResult)
    })

    it('should report a failed message for the dead-letter queue and still run the others', async () => {
        const scriptStore = new Map([['portal-a', loginScript]])
        const resultStore = new Map<string, RunResult>()
        const generateScript = async () => { throw new Error('model is down') }
        const handler = createHandler({ scriptStore, resultStore, browser, generateScript })

        const reply = await handler(sqsEvent(
            { requestId: 'R4', portalId: 'portal-d', url: `${portalUrl}/login.html` },
            { requestId: 'R5', portalId: 'portal-a', url: `${portalUrl}/login.html` },
        ))

        expect(reply).toEqual({ batchItemFailures: [{ itemIdentifier: 'msg-1' }] })
        expect(resultStore.has('R4')).toBe(false)
        expect(resultStore.get('R5')).toEqual({ passed: true, source: 'stored', costUsd: 0 })
    })
})
