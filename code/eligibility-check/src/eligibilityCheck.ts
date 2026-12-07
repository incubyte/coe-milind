export type PayerResponse = { status: number, contentType: string, body: string }

export type PayerClient = { fetchEligibility(memberId: string): Promise<PayerResponse> }

export type EligibilityOptions = { timeoutMs?: number, maxAttempts?: number }

export type Coverage = 'covered' | 'not covered'

export class PayerTimeoutError extends Error {
    name = 'PayerTimeoutError'
}

export class PayerErrorPageError extends Error {
    name = 'PayerErrorPageError'
}

const DEFAULT_TIMEOUT_MS = 2000
const DEFAULT_MAX_ATTEMPTS = 3

export function createEligibilityCheck(payerClient: PayerClient, options: EligibilityOptions = {}) {
    const { timeoutMs = DEFAULT_TIMEOUT_MS, maxAttempts = DEFAULT_MAX_ATTEMPTS } = options

    return {
        async checkEligibility(memberId: unknown): Promise<Coverage> {
            assertValidMemberId(memberId)
            return retry(() => askPayerOnce(memberId), maxAttempts)
        },
    }

    async function askPayerOnce(memberId: string): Promise<Coverage> {
        const response = await withTimeout(payerClient.fetchEligibility(memberId), timeoutMs)
        return toCoverage(response)
    }
}

export type BatchMember = { memberId: string, payerId: string }

export type PayerGroup = { covered: string[], notCovered: string[] }

export type BatchResult = Record<string, PayerGroup>

export function createBatchEligibilityCheck(payerClients: Record<string, PayerClient>, options: EligibilityOptions = {}) {
    return {
        async checkAll(members: BatchMember[]): Promise<BatchResult> {
            const result: BatchResult = {}
            for (const { memberId, payerId } of members) {
                const coverage = await createEligibilityCheck(payerClients[payerId], options).checkEligibility(memberId)
                const group = result[payerId] ??= { covered: [], notCovered: [] }
                if (coverage === 'covered') {
                    group.covered.push(memberId)
                } else {
                    group.notCovered.push(memberId)
                }
            }
            return result
        },
    }
}

async function retry<T>(attemptOnce: () => Promise<T>, maxAttempts: number): Promise<T> {
    for (let attempt = 1; ; attempt++) {
        try {
            return await attemptOnce()
        } catch (error) {
            if (!isRetryable(error) || attempt === maxAttempts) {
                throw error
            }
        }
    }
}

function isRetryable(error: unknown): boolean {
    return error instanceof PayerTimeoutError || error instanceof PayerErrorPageError
}

async function withTimeout<T>(pending: Promise<T>, timeoutMs: number): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new PayerTimeoutError('payer timed out')), timeoutMs)
    })
    try {
        return await Promise.race([pending, timeout])
    } finally {
        clearTimeout(timer)
    }
}

function assertValidMemberId(memberId: unknown): asserts memberId is string {
    if (typeof memberId !== 'string' || memberId.trim() === '') {
        throw new Error('invalid member id')
    }
}

function toCoverage(response: PayerResponse): Coverage {
    if (isErrorPage(response)) {
        throw new PayerErrorPageError('payer returned an error page')
    }
    return JSON.parse(response.body).covered ? 'covered' : 'not covered'
}

function isErrorPage(response: PayerResponse): boolean {
    const isHtml = response.contentType.includes('text/html')
    const isOk = response.status >= 200 && response.status <= 299
    return isHtml || !isOk
}
