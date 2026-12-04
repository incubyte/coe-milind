import type { PayerClient, PayerResponse } from './eligibilityCheck'

export class FakePayerClient implements PayerClient {
    private readonly responses: PayerResponse[]

    constructor(responses: PayerResponse[]) {
        this.responses = [...responses]
    }

    async fetchEligibility(memberId: string): Promise<PayerResponse> {
        const response = this.responses.shift()
        if (response === undefined) {
            throw new Error('fake payer has no scripted response')
        }
        return response
    }
}
