# Part 1 · Day 3: Test Doubles & Outside-in TDD

**Date completed:** 2026-12-04 · **Time spent:** 5.5 hours

## Success criteria

| Criterion | Done? | Evidence |
|---|---|---|
| Explains stubs, mocks, fakes and spies | Yes | [Test doubles](#test-doubles) |
| Chooses between classical and mockist style with a reason | Yes | [Classical vs mockist](#classical-vs-mockist) |
| Builds a service outside-in with no real network calls in tests | Yes | [Eligibility check](#practice-eligibility-check-service) · [Code](../code/eligibility-check/) |
| Covers error and timeout cases | Yes | [Slow payer and error page](#exercise-slow-payer-and-error-page) |
| Checks that AI-written tests fail first | Yes | [AI retry rule](#ai-beesdd-retry-rule) |

## Key learnings

### Test doubles

- **Dummy:** Passed in but never used.
- **Stub:** Returns canned answers.
- **Spy:** A stub that also records how it was called.
- **Mock:** Set up with expectations and fails if they aren't met (`vi.fn()` + `toHaveBeenCalledWith`).
- **Fake:** A simpler working version, such as an in-memory database or Vitest's fake clock.

My `FakePayerClient` is really a **stub + spy**: it replays scripted answers and records `calls`. The only true fake I used was the clock (`vi.useFakeTimers()`).

### Classical vs mockist

- **Classical:** Use real collaborators and check the result.
- **Mockist:** Replace every collaborator and check the calls.

I went **mostly classical**. The payer is the only collaborator worth replacing because it's a network call, and most tests check what `checkEligibility` returns. I only checked calls where the call *is* the behaviour, such as retry counts or "don't call the payer for an invalid ID".

### Outside-in TDD

I started from what the caller needs: `checkEligibility('M123')` returns `'covered'`. Then I let the failing tests decide what the payer interface should look like. The first green didn't even call the payer; the `'not covered'` test forced it to.

### Vitest

- `vi.fn()`, `vi.spyOn()` and `vi.mock()`: I didn't need them, because injecting the payer was simpler.
- `vi.useFakeTimers()` with `advanceTimersByTimeAsync()`: timeout tests run instantly.
- `vi.getTimerCount()`: catches leaked timers.
- **Gotcha:** attach `expect(p).rejects…` *before* advancing time, or Vitest reports an unhandled rejection.

## Exercises

### Practice: Eligibility-check service

**Code:** [code/eligibility-check/](../code/eligibility-check/) · **Spec:** [eligibility-check-spec.md](../docs/specs/eligibility-check-spec.md)

```bash
cd code/eligibility-check
npm install
npm run test:run
```

- `createEligibilityCheck(payerClient, { timeoutMs, maxAttempts })` takes a member ID and returns `'covered'` or `'not covered'`.
- The payer is injected, so there is no network call in any test.
- Invalid IDs (non-string, empty, whitespace) throw before the payer is called.

**Result:** 21 tests, all passing, no TypeScript errors.

### Exercise: Slow payer and error page

| Scenario | Expected |
|---|---|
| Payer answers after the timeout (101 ms vs 100 ms) | `PayerTimeoutError` |
| Payer answers just before the timeout (99 ms) | `'covered'` |
| No timeout set: answer at 1999 ms / 2001 ms | `'covered'` / `PayerTimeoutError` |
| Payer answers in time | No timers left running |
| HTML response or a 503 status | `PayerErrorPageError` |

### AI: /bee:sdd retry rule

I ran `/bee:sdd` test-first: one `red:` commit, then one `green:` commit, per test.

**Retry rule:** 3 attempts by default (configurable), no delay between them. It retries only timeouts and error pages, and throws the last error if every attempt fails.

**Did the tests fail first?** I didn't trust the AI's report. I checked out every commit and ran the tests.

- Every `red:` fails exactly one new test, and every `green:` passes.
- No orphan greens (Day 2 had 12).
- 14 tests failed first.
- 7 passed straight away and were committed as `test: … (passes with no new code)`. For each one I broke the code on purpose to confirm the test can fail.

| Retry test | Failed first? | Commits |
|---|---|---|
| Timeout, then success | Yes: `rejected PayerTimeoutError instead of resolving` | `ba2695f` → `b1122a2` |
| Error page, then success | Yes: `PayerErrorPageError` thrown | `31d8d35` → `acf3318` |
| 3 attempts by default | Yes: `expected length 3 but got 2` | `8d7c3c4` → `6f9cb24` |
| Configured attempt count | Yes: `expected length 5 but got 3` | `68bab38` → `a4406ae` |
| Throws the last error | No new code needed | `9f5227e` |
| No delay between attempts | No new code needed | `03ee05f` |
| No retry on "not covered" | No new code needed | `380b543` |

**What I pushed back on:**

1. **Fragile fixtures:** after retry was added, three older tests were patched by queuing three failures, which tied them to the retry count. I changed them to `maxAttempts: 1` (`4c98f3f`).
2. **Default timeout checked from one side:** it was only tested at 1999 ms, so a 5000 ms default would still pass. I added a 2001 ms test (`b264de1`).
3. **Code ahead of its test:** a green added a `status < 200` check that no test needed.
4. **Known gap:** `maxAttempts: 0` retries forever. That needs its own failing test first.

## Reflection

**Where did a mock make a test brittle?** Adding retry broke three tests whose behaviour hadn't changed. My scripted payer had one answer queued, but the service now asked three times. Any double that bakes in *how many times* it's called is coupled to the implementation. Call counts only belong in tests where the count is the point.

**Where did a fake make it clearer?** The fake clock. Timeout tests read like a timeline ("answers at 99 ms, timeout at 100 ms → covered") and run instantly. The hand-written payer also reads better than `vi.fn()` chains (`new FakePayerClient([errorPage(), coverageAnswer(true)])`), and it fails loudly on an unexpected extra call.

## AI use

- `/bee:sdd` built the service in 4 slices. I made every design call: payer contract, error types, timeout, retry rule and validation.
- I switched it from code-first to strict test-first.
- I replayed every commit myself to verify red before green.
- Claude Code drafted these notes from the commit history.

## Open questions

- When a new feature breaks old tests' setup, is the fix a `refactor:` or a `test:`?
- Should a timed-out payer request be cancelled (`AbortSignal`), not just ignored?

