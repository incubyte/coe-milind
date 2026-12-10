import type { Coverage } from './eligibilityCheck'
import type { ResultStore } from './sqsHandler'

export class FakeResultStore implements ResultStore {
    readonly saved = new Map<string, Coverage>()

    async save(requestId: string, coverage: Coverage): Promise<void> {
        this.saved.set(requestId, coverage)
    }
}
