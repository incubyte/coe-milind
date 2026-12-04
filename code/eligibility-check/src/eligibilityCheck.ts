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
            for (let attempt = 1; ; attempt++) {
                try {
                    return await askPayerOnce(memberId)
                } catch (error) {
                    const isRetryable = error instanceof PayerTimeoutError || error instanceof PayerErrorPageError
                    if (!isRetryable || attempt === maxAttempts) {
                        throw error
                    }
                }
            }
        },
    }

    async function askPayerOnce(memberId: string): Promise<Coverage> {
        const response = await withTimeout(payerClient.fetchEligibility(memberId), timeoutMs)
        return toCoverage(response)
    }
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
