import type { PayerClient, PayerResponse } from './eligibilityCheck'

type DelayedResponse = { afterMs: number, response: PayerResponse }

export type ScriptedStep = PayerResponse | DelayedResponse

export function respondAfter(afterMs: number, response: PayerResponse): DelayedResponse {
    return { afterMs, response }
}

export class FakePayerClient implements PayerClient {
    readonly calls: string[] = []
    private readonly steps: ScriptedStep[]

    constructor(steps: ScriptedStep[]) {
        this.steps = [...steps]
    }

    async fetchEligibility(memberId: string): Promise<PayerResponse> {
        this.calls.push(memberId)
        const step = this.steps.shift()
        if (step === undefined) {
            throw new Error('fake payer has no scripted response')
        }
        if ('afterMs' in step) {
            return new Promise(resolve => setTimeout(() => resolve(step.response), step.afterMs))
        }
        return step
    }
}
