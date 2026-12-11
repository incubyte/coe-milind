import type { SQSBatchItemFailure, SQSEvent } from 'aws-lambda'
import type { Coverage } from './eligibilityCheck'

export type CheckEligibility = (memberId: string) => Promise<Coverage>

export type ResultStore = {
    find(requestId: string): Promise<Coverage | undefined>
    save(requestId: string, coverage: Coverage): Promise<void>
}

export function createSqsHandler(checkEligibility: CheckEligibility, resultStore: ResultStore) {
    return async (event: SQSEvent) => {
        const batchItemFailures: SQSBatchItemFailure[] = []

        for (const record of event.Records) {
            try {
                const { requestId, memberId } = JSON.parse(record.body)
                if (await resultStore.find(requestId) !== undefined) {
                    continue
                }
                const coverage = await checkEligibility(memberId)
                await resultStore.save(requestId, coverage)
            } catch {
                batchItemFailures.push({ itemIdentifier: record.messageId })
            }
        }
        
        return { batchItemFailures }
    }
}
