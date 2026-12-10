import type { SQSBatchItemFailure, SQSEvent } from 'aws-lambda'
import type { Coverage } from './eligibilityCheck'

export type CheckEligibility = (memberId: string) => Promise<Coverage>

export type ResultStore = { save(requestId: string, coverage: Coverage): Promise<void> }

export function createSqsHandler(checkEligibility: CheckEligibility, resultStore: ResultStore) {
    return async (event: SQSEvent) => {
        const batchItemFailures: SQSBatchItemFailure[] = []
        for (const record of event.Records) {
            let request
            try {
                request = JSON.parse(record.body)
            } catch {
                batchItemFailures.push({ itemIdentifier: record.messageId })
                continue
            }
            const { requestId, memberId } = request
            const coverage = await checkEligibility(memberId)
            await resultStore.save(requestId, coverage)
        }
        return { batchItemFailures }
    }
}
