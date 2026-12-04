# Part 1 · Day 3: Test Doubles & Outside-in TDD

**Date completed:** _TBD_ · **Time spent:** _TBD_

## Success criteria

| Criterion | Done? | Evidence |
|---|---|---|
| Explains stubs, mocks, fakes and spies | | [Test doubles](#test-doubles) |
| Chooses between classical and mockist style with a reason | | [Classical vs mockist TDD](#classical-vs-mockist-tdd) |
| Builds a service outside-in with no real network calls in tests | | [Eligibility-check service](#practice-eligibility-check-service) |
| Covers error and timeout cases | | [Slow payer and error page](#exercise-slow-payer-and-error-page) |
| Checks that AI-written tests fail first | | [AI retry rule](#ai-beesdd-retry-rule-test-first) |

## Key learnings

### Test doubles

<!-- One line each: what it is, when to use it, and a Vitest example. -->

- **Dummy:**
- **Stub:**
- **Spy:**
- **Mock:**
- **Fake:**

**Key takeaway:**

### Classical vs mockist TDD

<!-- Classical (Detroit): real collaborators, verify state. Mockist (London): mock collaborators, verify interactions. -->

| | Classical | Mockist |
|---|---|---|
| Collaborators | | |
| Verifies | | |
| Fits best when | | |
| Risk | | |

**My choice for this exercise and why:**

### Outside-in TDD

<!-- Start from the behaviour the caller needs, then let failing tests drive out the collaborators. -->

**Key takeaway:**

### Mocking in Vitest

- `vi.fn()`:
- `vi.spyOn()`:
- `vi.mock()`:
- `vi.useFakeTimers()`:
- `mockResolvedValue` / `mockRejectedValue`:

## Exercises

### Practice: Eligibility-check service

**Code:** [code/eligibility-check/](../code/eligibility-check/)

**How to run:**

```bash
cd code/eligibility-check
npm install
npm test          # watch mode
npm run test:run  # run once
```

**Requirements:**

- [ ] Takes a member ID and returns `covered` or `not covered`.
- [ ] Driven outside-in, starting from the caller's behaviour.
- [ ] Uses a fake payer client; no real network call in any test.

**Design:**

<!-- The service, the payer client interface, and the fake. -->

### Exercise: Slow payer and error page

- [ ] Slow payer (timeout).
- [ ] Payer returns an error page.

| Test | Scenario | Expected result | Double used |
|---|---|---|---|
| | | | |

### AI: /bee:sdd retry rule test-first

- [ ] Ran `/bee:sdd` to add a retry rule test-first.
- [ ] Checked that each AI-written test failed before its code was written.

**Retry rule:**

**Evidence that each test failed first:**

| Test | Failed first? | Failure message | Commit |
|---|---|---|---|
| | | | |

**What I accepted / rejected from the AI:**

## Reflection

**Where did a mock make a test brittle?**

**Where did a fake make a test clearer?**

## AI use

-

## Open questions

-

## Resources

- [Mocks Aren't Stubs (Martin Fowler)](https://martinfowler.com/articles/mocksArentStubs.html)
- [Mocking (Vitest)](https://vitest.dev/guide/mocking)
- [Mock Functions (Vitest)](https://vitest.dev/guide/learn/mock-functions)
