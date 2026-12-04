export type PayerResponse = { status: number, contentType: string, body: string }

export type PayerClient = { fetchEligibility(memberId: string): Promise<PayerResponse> }

export type EligibilityOptions = { timeoutMs?: number, maxAttempts?: number }

export type Coverage = 'covered' | 'not covered'

export class PayerTimeoutError extends Error {
    name = 'PayerTimeoutError'
}

export function createEligibilityCheck(payerClient: PayerClient, options: EligibilityOptions = {}) {
    return {
        async checkEligibility(memberId: unknown): Promise<Coverage> {
            assertValidMemberId(memberId)
            const response = await payerClient.fetchEligibility(memberId)
            return toCoverage(response)
        },
    }
}

function assertValidMemberId(memberId: unknown): asserts memberId is string {
    if (typeof memberId !== 'string' || memberId.trim() === '') {
        throw new Error('invalid member id')
    }
}

function toCoverage(response: PayerResponse): Coverage {
    return JSON.parse(response.body).covered ? 'covered' : 'not covered'
}
