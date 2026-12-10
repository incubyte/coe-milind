import { describe, it, expect } from 'vitest'
import { createSqsHandler } from './sqsHandler'

function sqsEvent(...bodies: string[]) {
    return { Records: bodies.map(body => ({ body })) }
}

describe('sqsHandler', () => {
    it('should report no batch item failures when the batch is empty', async () => {
        const handler = createSqsHandler()

        expect(await handler(sqsEvent())).toEqual({ batchItemFailures: [] })
    })
})
