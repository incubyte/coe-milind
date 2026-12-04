import { describe, it, expect } from 'vitest'
import { createEligibilityCheck } from './eligibilityCheck'
import type { PayerResponse } from './eligibilityCheck'
import { FakePayerClient } from './fakePayerClient'

function coverageAnswer(isCovered: boolean): PayerResponse {
    return { status: 200, contentType: 'application/json', body: JSON.stringify({ covered: isCovered }) }
}

describe('checkEligibility', () => {
    it('should return covered when the payer answers that the member is covered', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        expect(await checkEligibility('M123')).toBe('covered')
    })

    it('should return not covered when the payer answers that the member is not covered', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(false)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        expect(await checkEligibility('M123')).toBe('not covered')
    })

    it('should ask the payer about the exact member id it was given', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        await checkEligibility('M-00042')

        expect(payerClient.calls).toEqual(['M-00042'])
    })

    it('should throw invalid member id when the member id is not a string', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        await expect(checkEligibility(42)).rejects.toThrow('invalid member id')
    })

    it('should throw invalid member id when the member id is an empty string', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        await expect(checkEligibility('')).rejects.toThrow('invalid member id')
    })

    it('should throw invalid member id when the member id is only whitespace', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        await expect(checkEligibility(' \t ')).rejects.toThrow('invalid member id')
    })

    it('should not call the payer when the member id is invalid', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        await expect(checkEligibility('')).rejects.toThrow('invalid member id')

        expect(payerClient.calls).toEqual([])
    })
})
