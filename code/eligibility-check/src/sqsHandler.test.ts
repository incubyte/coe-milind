import { describe, it, expect } from 'vitest'
import type { SQSEvent, SQSRecord } from 'aws-lambda'
import { createSqsHandler } from './sqsHandler'
import { createEligibilityCheck } from './eligibilityCheck'
import type { PayerResponse } from './eligibilityCheck'
import { FakePayerClient } from './fakePayerClient'
import { FakeResultStore } from './fakeResultStore'

function coverageAnswer(isCovered: boolean): PayerResponse {
    return { status: 200, contentType: 'application/json', body: JSON.stringify({ covered: isCovered }) }
}

function sqsEvent(...bodies: string[]): SQSEvent {
    return { Records: bodies.map((body, i) => ({ messageId: `msg-${i + 1}`, body }) as SQSRecord) } as SQSEvent
}

describe('sqsHandler', () => {
    it('should report no batch item failures when the batch is empty', async () => {
        const { checkEligibility } = createEligibilityCheck(new FakePayerClient([]))
        const handler = createSqsHandler(checkEligibility, new FakeResultStore())

        expect(await handler(sqsEvent())).toEqual({ batchItemFailures: [] })
    })

    it("should save the coverage for the message's requestId", async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)
        const store = new FakeResultStore()
        const handler = createSqsHandler(checkEligibility, store)

        await handler(sqsEvent(JSON.stringify({ requestId: 'R1', memberId: 'M123' })))

        expect(store.saved).toEqual(new Map([['R1', 'covered']]))
    })

    it('should report a message whose body is not JSON as a batch item failure', async () => {
        const { checkEligibility } = createEligibilityCheck(new FakePayerClient([]))
        const handler = createSqsHandler(checkEligibility, new FakeResultStore())

        expect(await handler(sqsEvent('not json'))).toEqual({ batchItemFailures: [{ itemIdentifier: 'msg-1' }] })
    })

    it('should report a message with an invalid member id and still save the other messages', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)
        const store = new FakeResultStore()
        const handler = createSqsHandler(checkEligibility, store)

        const result = await handler(sqsEvent(
            JSON.stringify({ requestId: 'R1', memberId: '' }),
            JSON.stringify({ requestId: 'R2', memberId: 'M123' }),
        ))

        expect(result).toEqual({ batchItemFailures: [{ itemIdentifier: 'msg-1' }] })
        expect(store.saved).toEqual(new Map([['R2', 'covered']]))
    })

    it('should keep the stored result and not ask the payer again for a repeated request', async () => {
        const store = new FakeResultStore()
        store.saved.set('R1', 'not covered')
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)
        const handler = createSqsHandler(checkEligibility, store)

        await handler(sqsEvent(JSON.stringify({ requestId: 'R1', memberId: 'M123' })))

        expect(store.saved).toEqual(new Map([['R1', 'not covered']]))
        expect(payerClient.calls).toEqual([])
    })
})
