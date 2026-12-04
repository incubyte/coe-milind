# Spec: Eligibility Check

## Overview
A service that takes a member ID and tells the caller whether the member is 'covered' or 'not covered' by asking a payer client. It is built outside-in against a hand-written fake payer client, so no test ever makes a network call. It handles a slow payer (timeout), a payer that returns an error page, and retries those failures.

## Slice 1: Covered / not covered (walking skeleton)
- [ ] Returns 'covered' when the payer answers that the member is covered
- [ ] Returns 'not covered' when the payer answers that the member is not covered
- [ ] Asks the payer about the exact member ID it was given
- [ ] Throws 'invalid member id' when the member ID is not a string
- [ ] Throws 'invalid member id' when the member ID is an empty string
- [ ] Throws 'invalid member id' when the member ID is only whitespace
- [ ] Does not call the payer when the member ID is invalid

## Slice 2: Slow payer (timeout)
- [ ] Throws PayerTimeoutError when the payer has not answered within the injected timeout
- [ ] Still returns the payer's answer when it arrives just before the injected timeout
- [ ] Uses a 2000 ms timeout when no timeout is injected
- [ ] Leaves no pending timers after the payer answers in time

## Slice 3: Error page
- [ ] Throws PayerErrorPageError when the payer responds with an HTML body
- [ ] Throws PayerErrorPageError when the payer responds with a non-OK status

## Slice 4: Retry rule
- [ ] Returns the payer's answer when a timeout is followed by a successful attempt
- [ ] Returns the payer's answer when an error page is followed by a successful attempt
- [ ] Calls the payer 3 times in total when every attempt fails and no attempt count is injected
- [ ] Calls the payer the injected number of times when every attempt fails
- [ ] Throws the last attempt's domain error once all attempts have failed
- [ ] Retries immediately with no delay between attempts
- [ ] Calls the payer only once when the answer is 'not covered'

Note for the TDD planner: some Slice 4 behaviours may already pass once retry exists. These include "no retry on 'not covered'" (which follows from the success path) and "no payer call on an invalid member ID" (already covered in Slice 1). If a test passes with no new code, record that in the Day 3 notes. Don't fake a red/green cycle for it.

## API Shape (indicative)

```ts
// Port, defined by the service and implemented by the fake in src/fakePayerClient.ts
type PayerResponse = { status: number, contentType: string, body: string }
type PayerClient = { fetchEligibility(memberId: string): Promise<PayerResponse> }

type EligibilityOptions = { timeoutMs?: number, maxAttempts?: number }  // defaults: 2000, 3

checkEligibility(memberId: unknown): Promise<'covered' | 'not covered'>
// throws: Error('invalid member id'), PayerTimeoutError, PayerErrorPageError
```

Example OK payer response: `{ status: 200, contentType: 'application/json', body: '{"covered":true}' }`
Example error page: `{ status: 503, contentType: 'text/html', body: '<html>Service Unavailable</html>' }`

How the service is wired (a constructor or a factory taking `(payerClient, options)`) is the planner's call. The service must stay a single module.

## Out of Scope
- A real HTTP payer adapter and any network call in any test
- Cancelling the in-flight payer request on timeout (no AbortSignal). The service only stops waiting and clears its timer.
- Backoff or delay between retries
- Retrying 'not covered' answers or invalid member IDs
- Member ID format rules beyond non-empty string (no length or character rules)
- A 200 JSON response that is malformed or has no `covered` field (not specified for now)
- Caching, logging, metrics

## Technical Context
- Location: code/eligibility-check/src/. Service and tests: eligibilityCheck.ts / eligibilityCheck.test.ts. Fake: fakePayerClient.ts.
- Patterns: ESM, strict TS, Vitest with explicit imports, `describe` / `it('should ...')`, named exports, `unknown` at the boundary narrowed with typeof, lowercase error messages, constants at module level (default timeout, default attempts).
- Timeouts tested with `vi.useFakeTimers()` + `vi.advanceTimersByTimeAsync()`. Assert no leaked timers with `vi.getTimerCount()`.
- Process: strict test-first. For every AC, write the test, run it, see it fail, record the failure message, commit `red:`, then commit `green:`. A `refactor:` commit adds no behaviour.
- Risk level: LOW (learning exercise)
