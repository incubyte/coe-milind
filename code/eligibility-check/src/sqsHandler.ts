import type { SQSBatchItemFailure, SQSEvent } from 'aws-lambda'
import type { Coverage } from './eligibilityCheck'

export type CheckEligibility = (memberId: string) => Promise<Coverage>

export type ResultStore = { save(requestId: string, coverage: Coverage): Promise<void> }

export function createSqsHandler(checkEligibility: CheckEligibility, resultStore: ResultStore) {
    return async (event: SQSEvent) => {
        const batchItemFailures: SQSBatchItemFailure[] = []

        for (const record of event.Records) {
            try {
                const { requestId, memberId } = JSON.parse(record.body)
                const coverage = await checkEligibility(memberId)
                await resultStore.save(requestId, coverage)
            } catch {
                batchItemFailures.push({ itemIdentifier: record.messageId })
            }
        }
        
        return { batchItemFailures }
    }
}
