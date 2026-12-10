export function createSqsHandler() {
    return async (_event: unknown) => ({ batchItemFailures: [] })
}
