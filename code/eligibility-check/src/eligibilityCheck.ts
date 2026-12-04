export type PayerResponse = { status: number, contentType: string, body: string }

export type PayerClient = { fetchEligibility(memberId: string): Promise<PayerResponse> }

export type EligibilityOptions = { timeoutMs?: number, maxAttempts?: number }

export type Coverage = 'covered' | 'not covered'

export function createEligibilityCheck(payerClient: PayerClient, options: EligibilityOptions = {}) {
    return {
        async checkEligibility(memberId: unknown): Promise<Coverage> {
            return 'not covered'
        },
    }
}
