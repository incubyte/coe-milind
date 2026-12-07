# Part 1 · Day 4: TDD with AI

**Date completed:** 2026-12-07 · **Time spent:** about 4:30 hours

## Success criteria

| Criterion | Done? | Evidence |
|---|---|---|
| Has a CLAUDE.md with clear TDD rules | Yes | [CLAUDE.md](#practice-claudemd) |
| Drives a feature with BEE one test at a time | Yes | [Feature with /bee:sdd](#exercise-group-results-by-payer-with-beesdd) |
| Finds and removes weak AI tests | Yes | [Break the code](#exercise-break-the-code-on-purpose) |
| Reviews AI-written code in a pull request | Yes | [PR review](#exercise-review-the-pull-request) |
| Names warning signs in AI output | Yes | [Reflection](#reflection) |

## Study: keeping the AI inside the TDD loop

Experienced engineers like Kent Beck don't let the AI write big changes in one go. I copied his approach: a `plan.md` lists the tests, and "go" means **one** test, make it pass, stop. I check every step before the next "go".

## Learn

- **Give the AI a check to run.** I added `npm run check` (type check + tests). The AI has to run it and show the result instead of saying "done".
- **Write a CLAUDE.md.** It holds the rules the AI follows every session, so I don't have to repeat them.
- **Read AI tests critically.** For each test I ask: does it check behaviour, and would it fail if the code were wrong?

## Practice: CLAUDE.md

**File:** [code/eligibility-check/CLAUDE.md](../code/eligibility-check/CLAUDE.md)

My main rules:

- One test at a time, from `plan.md`.
- See the test fail for the right reason before writing code.
- Write only enough code to pass.
- Keep refactoring and new behaviour in separate commits.
- Never skip, delete or weaken a test to get green.
- Stop and ask me if you're going in circles or adding things I didn't ask for.

## Exercise: group results by payer with /bee:sdd

**Plan:** [plan.md](../code/eligibility-check/plan.md)

I asked for one new thing: check a list of members and group the answers by payer.

```ts
checkAll([{ memberId: 'M1', payerId: 'aetna' }, { memberId: 'M3', payerId: 'cigna' }])
// => { aetna: { covered: ['M1'], notCovered: [] }, cigna: { covered: ['M3'], notCovered: [] } }
```

- I said "go" 8 times, and got 8 tests, each in its own small commit.
- When bee asked about design choices, I made the decisions.

## Exercise: break the code on purpose

I broke the new code in 13 small ways, one at a time, to see if the AI's tests would notice.

- Every break was caught, so no test needed to be deleted.
- One test **passed for the wrong reason**: it never really checked what its name said. I fixed it, so it now fails for the right reason.

## Exercise: review the pull request

**PR:**

What I'd tell a teammate:

- A new check is created for every member; one per payer is enough.
- An unknown payer crashes with an unclear error.
- Members are checked one at a time, so one slow payer slows everything.

## Reflection

**Three signs that AI output needs a closer look:**

1. **A test fails for the wrong reason.** If the failure message doesn't mention the behaviour being tested, the test isn't testing it.
2. **A test passes straight away.** It may not be able to fail, so I break the code to find out.
3. **Code that only pretends to work.** One early step marked everyone as covered without asking the payer. That's OK as a first step, but a later test must force the real code.
