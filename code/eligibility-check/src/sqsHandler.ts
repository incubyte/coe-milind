import type { Coverage } from './eligibilityCheck'

export type CheckEligibility = (memberId: string) => Promise<Coverage>

export type ResultStore = { save(requestId: string, coverage: Coverage): Promise<void> }

export function createSqsHandler(checkEligibility: CheckEligibility, resultStore: ResultStore) {
    return async (_event: unknown) => ({ batchItemFailures: [] })
}
