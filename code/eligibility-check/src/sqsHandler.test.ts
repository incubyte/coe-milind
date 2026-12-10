import { describe, it, expect } from 'vitest'
import { createSqsHandler } from './sqsHandler'
import { createEligibilityCheck } from './eligibilityCheck'
import { FakePayerClient } from './fakePayerClient'
import { FakeResultStore } from './fakeResultStore'

function sqsEvent(...bodies: string[]) {
    return { Records: bodies.map(body => ({ body })) }
}

describe('sqsHandler', () => {
    it('should report no batch item failures when the batch is empty', async () => {
        const { checkEligibility } = createEligibilityCheck(new FakePayerClient([]))
        const handler = createSqsHandler(checkEligibility, new FakeResultStore())

        expect(await handler(sqsEvent())).toEqual({ batchItemFailures: [] })
    })
})
