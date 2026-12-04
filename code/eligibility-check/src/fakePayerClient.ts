import type { PayerClient, PayerResponse } from './eligibilityCheck'

export class FakePayerClient implements PayerClient {
    readonly calls: string[] = []
    private readonly responses: PayerResponse[]

    constructor(responses: PayerResponse[]) {
        this.responses = [...responses]
    }

    async fetchEligibility(memberId: string): Promise<PayerResponse> {
        this.calls.push(memberId)
        const response = this.responses.shift()
        if (response === undefined) {
            throw new Error('fake payer has no scripted response')
        }
        return response
    }
}
