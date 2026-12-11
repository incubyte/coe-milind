import type { Coverage } from './eligibilityCheck'
import type { ResultStore } from './sqsHandler'

export class FakeResultStore implements ResultStore {
    readonly saved = new Map<string, Coverage>()

    async find(requestId: string): Promise<Coverage | undefined> {
        return this.saved.get(requestId)
    }

    async save(requestId: string, coverage: Coverage): Promise<void> {
        this.saved.set(requestId, coverage)
    }
}
