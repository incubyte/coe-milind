import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createBatchEligibilityCheck, createEligibilityCheck, PayerErrorPageError, PayerTimeoutError } from './eligibilityCheck'
import type { PayerResponse } from './eligibilityCheck'
import { FakePayerClient, respondAfter } from './fakePayerClient'

function coverageAnswer(isCovered: boolean): PayerResponse {
    return { status: 200, contentType: 'application/json', body: JSON.stringify({ covered: isCovered }) }
}

function errorPage(): PayerResponse {
    return { status: 503, contentType: 'text/html', body: '<html>Service Unavailable</html>' }
}

describe('checkEligibility', () => {
    it('should return covered when the payer answers that the member is covered', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        expect(await checkEligibility('M123')).toBe('covered')
    })

    it('should return not covered when the payer answers that the member is not covered', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(false)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        expect(await checkEligibility('M123')).toBe('not covered')
    })

    it('should ask the payer about the exact member id it was given', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        await checkEligibility('M-00042')

        expect(payerClient.calls).toEqual(['M-00042'])
    })

    it('should throw invalid member id when the member id is not a string', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        await expect(checkEligibility(42)).rejects.toThrow('invalid member id')
    })

    it('should throw invalid member id when the member id is an empty string', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        await expect(checkEligibility('')).rejects.toThrow('invalid member id')
    })

    it('should throw invalid member id when the member id is only whitespace', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        await expect(checkEligibility(' \t ')).rejects.toThrow('invalid member id')
    })

    it('should not call the payer when the member id is invalid', async () => {
        const payerClient = new FakePayerClient([coverageAnswer(true)])
        const { checkEligibility } = createEligibilityCheck(payerClient)

        await expect(checkEligibility('')).rejects.toThrow('invalid member id')

        expect(payerClient.calls).toEqual([])
    })

    describe('with a slow payer', () => {
        beforeEach(() => {
            vi.useFakeTimers()
        })

        afterEach(() => {
            vi.useRealTimers()
        })

        it('should throw PayerTimeoutError when the payer has not answered within the injected timeout', async () => {
            const payerClient = new FakePayerClient([respondAfter(101, coverageAnswer(true))])
            const { checkEligibility } = createEligibilityCheck(payerClient, { timeoutMs: 100, maxAttempts: 1 })

            const eligibility = checkEligibility('M123')
            const assertion = expect(eligibility).rejects.toThrow(PayerTimeoutError)
            await vi.advanceTimersByTimeAsync(101)

            await assertion
        })

        it('should still return the payer answer when it arrives just before the injected timeout', async () => {
            const payerClient = new FakePayerClient([respondAfter(99, coverageAnswer(true))])
            const { checkEligibility } = createEligibilityCheck(payerClient, { timeoutMs: 100 })

            const eligibility = checkEligibility('M123')
            const assertion = expect(eligibility).resolves.toBe('covered')
            await vi.advanceTimersByTimeAsync(99)

            await assertion
        })

        it('should use a 2000 ms timeout when no timeout is injected', async () => {
            const payerClient = new FakePayerClient([respondAfter(1999, coverageAnswer(true))])
            const { checkEligibility } = createEligibilityCheck(payerClient)

            const eligibility = checkEligibility('M123')
            const assertion = expect(eligibility).resolves.toBe('covered')
            await vi.advanceTimersByTimeAsync(1999)

            await assertion
        })

        it('should throw PayerTimeoutError at 2001 ms when no timeout is injected', async () => {
            const payerClient = new FakePayerClient([respondAfter(2001, coverageAnswer(true))])
            const { checkEligibility } = createEligibilityCheck(payerClient, { maxAttempts: 1 })

            const eligibility = checkEligibility('M123')
            const assertion = expect(eligibility).rejects.toThrow(PayerTimeoutError)
            await vi.advanceTimersByTimeAsync(2001)

            await assertion
        })

        it('should leave no pending timers after the payer answers in time', async () => {
            const payerClient = new FakePayerClient([respondAfter(50, coverageAnswer(true))])
            const { checkEligibility } = createEligibilityCheck(payerClient, { timeoutMs: 100 })

            const eligibility = checkEligibility('M123')
            await vi.advanceTimersByTimeAsync(50)
            await eligibility

            expect(vi.getTimerCount()).toBe(0)
        })
    })

    describe('with an error page', () => {
        it('should throw PayerErrorPageError when the payer responds with an html body', async () => {
            const htmlBody: PayerResponse = { status: 200, contentType: 'text/html', body: '<html>Service Unavailable</html>' }
            const payerClient = new FakePayerClient([htmlBody])
            const { checkEligibility } = createEligibilityCheck(payerClient, { maxAttempts: 1 })

            await expect(checkEligibility('M123')).rejects.toThrow(PayerErrorPageError)
        })

        it('should throw PayerErrorPageError when the payer responds with a non-ok status', async () => {
            const nonOkStatus: PayerResponse = { status: 503, contentType: 'application/json', body: '{"error":"service unavailable"}' }
            const payerClient = new FakePayerClient([nonOkStatus])
            const { checkEligibility } = createEligibilityCheck(payerClient, { maxAttempts: 1 })

            await expect(checkEligibility('M123')).rejects.toThrow(PayerErrorPageError)
        })
    })

    describe('with retries', () => {
        beforeEach(() => {
            vi.useFakeTimers()
        })

        afterEach(() => {
            vi.useRealTimers()
        })

        it('should return the payer answer when a timeout is followed by a successful attempt', async () => {
            const payerClient = new FakePayerClient([
                respondAfter(101, coverageAnswer(true)),
                coverageAnswer(true),
            ])
            const { checkEligibility } = createEligibilityCheck(payerClient, { timeoutMs: 100 })

            const eligibility = checkEligibility('M123')
            const assertion = expect(eligibility).resolves.toBe('covered')
            await vi.advanceTimersByTimeAsync(100)

            await assertion
        })

        it('should return the payer answer when an error page is followed by a successful attempt', async () => {
            const payerClient = new FakePayerClient([errorPage(), coverageAnswer(true)])
            const { checkEligibility } = createEligibilityCheck(payerClient)

            expect(await checkEligibility('M123')).toBe('covered')
        })

        it('should call the payer 3 times in total when every attempt fails and no attempt count is injected', async () => {
            const payerClient = new FakePayerClient([errorPage(), errorPage(), errorPage()])
            const { checkEligibility } = createEligibilityCheck(payerClient)

            await expect(checkEligibility('M123')).rejects.toThrow(PayerErrorPageError)

            expect(payerClient.calls).toHaveLength(3)
        })

        it('should call the payer the injected number of times when every attempt fails', async () => {
            const payerClient = new FakePayerClient([errorPage(), errorPage(), errorPage(), errorPage(), errorPage()])
            const { checkEligibility } = createEligibilityCheck(payerClient, { maxAttempts: 5 })

            await expect(checkEligibility('M123')).rejects.toThrow(PayerErrorPageError)

            expect(payerClient.calls).toHaveLength(5)
        })

        it('should throw the last attempt domain error once all attempts have failed', async () => {
            const payerClient = new FakePayerClient([
                respondAfter(101, coverageAnswer(true)),
                respondAfter(101, coverageAnswer(true)),
                errorPage(),
            ])
            const { checkEligibility } = createEligibilityCheck(payerClient, { timeoutMs: 100 })

            const eligibility = checkEligibility('M123')
            const assertion = expect(eligibility).rejects.toThrow(PayerErrorPageError)
            await vi.advanceTimersByTimeAsync(200)

            await assertion
        })

        it('should retry immediately with no delay between attempts', async () => {
            const payerClient = new FakePayerClient([
                respondAfter(101, coverageAnswer(true)),
                coverageAnswer(true),
            ])
            const { checkEligibility } = createEligibilityCheck(payerClient, { timeoutMs: 100 })

            const eligibility = checkEligibility('M123')
            await vi.advanceTimersByTimeAsync(100)

            expect(payerClient.calls).toHaveLength(2)
            await eligibility
        })

        it('should call the payer only once when the answer is not covered', async () => {
            const payerClient = new FakePayerClient([coverageAnswer(false), coverageAnswer(true)])
            const { checkEligibility } = createEligibilityCheck(payerClient)

            await checkEligibility('M123')

            expect(payerClient.calls).toHaveLength(1)
        })
    })
})

describe('checkAll', () => {
    it('should return an empty result when the member list is empty', async () => {
        const { checkAll } = createBatchEligibilityCheck({ aetna: new FakePayerClient([]) })

        expect(await checkAll([])).toEqual({})
    })

    it('should list a covered member under its payer\'s covered list', async () => {
        const { checkAll } = createBatchEligibilityCheck({ aetna: new FakePayerClient([coverageAnswer(true)]) })

        expect(await checkAll([{ memberId: 'M1', payerId: 'aetna' }]))
            .toEqual({ aetna: { covered: ['M1'], notCovered: [] } })
    })

    it('should list a not-covered member under its payer\'s notCovered list', async () => {
        const { checkAll } = createBatchEligibilityCheck({ aetna: new FakePayerClient([coverageAnswer(false)]) })

        expect(await checkAll([{ memberId: 'M2', payerId: 'aetna' }]))
            .toEqual({ aetna: { covered: [], notCovered: ['M2'] } })
    })

    it('should ask the payer named by each member\'s payerId and group the results under that payer', async () => {
        const { checkAll } = createBatchEligibilityCheck({
            aetna: new FakePayerClient([coverageAnswer(true)]),
            cigna: new FakePayerClient([coverageAnswer(false)]),
        })

        expect(await checkAll([{ memberId: 'M1', payerId: 'aetna' }, { memberId: 'M3', payerId: 'cigna' }]))
            .toEqual({
                aetna: { covered: ['M1'], notCovered: [] },
                cigna: { covered: [], notCovered: ['M3'] },
            })
    })

    it('should leave out a configured payer that has no members in the list', async () => {
        const { checkAll } = createBatchEligibilityCheck({
            aetna: new FakePayerClient([coverageAnswer(true)]),
            cigna: new FakePayerClient([]),
        })

        expect(await checkAll([{ memberId: 'M1', payerId: 'aetna' }]))
            .toEqual({ aetna: { covered: ['M1'], notCovered: [] } })
    })

    it('should keep members in input order within a payer\'s group', async () => {
        const { checkAll } = createBatchEligibilityCheck({
            aetna: new FakePayerClient([coverageAnswer(true), coverageAnswer(true)]),
        })

        expect(await checkAll([{ memberId: 'M2', payerId: 'aetna' }, { memberId: 'M1', payerId: 'aetna' }]))
            .toEqual({ aetna: { covered: ['M2', 'M1'], notCovered: [] } })
    })

    it('should fail with invalid member id when any member ID is invalid', async () => {
        const { checkAll } = createBatchEligibilityCheck({ aetna: new FakePayerClient([coverageAnswer(true)]) })

        await expect(checkAll([{ memberId: 'M1', payerId: 'aetna' }, { memberId: '', payerId: 'aetna' }]))
            .rejects.toThrow('invalid member id')
    })

    it('should fail with the payer\'s domain error when any payer check fails, passing the injected options to each check', async () => {
        const cigna = new FakePayerClient([errorPage(), errorPage(), errorPage()])
        const { checkAll } = createBatchEligibilityCheck(
            { aetna: new FakePayerClient([coverageAnswer(true)]), cigna },
            { maxAttempts: 1 },
        )

        await expect(checkAll([{ memberId: 'M1', payerId: 'aetna' }, { memberId: 'M3', payerId: 'cigna' }]))
            .rejects.toThrow(PayerErrorPageError)
        expect(cigna.calls).toEqual(['M3'])
    })
})
