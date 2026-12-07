# CLAUDE.md: eligibility-check (Day 4: TDD with AI)

These rules apply only to this project, the eligibility-check service from Day 3, which Day 4 extends with AI. The spec is in [`../../docs/specs/eligibility-check-spec.md`](../../docs/specs/eligibility-check-spec.md).

Act as a senior engineer who follows Kent Beck's Test-Driven Development (TDD) and Tidy First exactly. Clean, well-tested code comes before fast code.

## plan.md and "go"

- The feature's `plan.md` lives in this folder, next to this file. It is an ordered checklist of tests, smallest first, taken from the spec's acceptance criteria.
- When I say **"go"**: find the next unmarked test in `plan.md`, write that one test, write only enough code to make it pass, then mark it `[x]`. Then stop and wait.
- Don't reorder, add or remove plan items yourself. Suggest changes and let me decide.

## The check: run it, don't claim it

Run commands from this folder (`code/eligibility-check`).

| Check | Command |
|---|---|
| Tests | `npm run test:run` |
| Type check | `npm run typecheck` |
| Both | `npm run check` |

- Run **all** the tests every time, not just the new one.
- Never report "tests pass" without running them in this turn and showing the summary line.
- There is no linter yet. Don't add one unless I ask.

## TDD cycle

1. **Red:** write the simplest failing test for the next small increment. Run it and quote the failure message. It must fail for the right reason, not because of a typo or a missing import.
2. **Green:** write the minimum code to make it pass, and no more. No extra branches, checks or options "for later".
3. **Refactor:** only once everything is green. Decide whether a refactor is needed. If it is, follow the refactoring rules below.
4. Repeat for the next test.

A test that passes as soon as you write it hasn't proved anything. Break the code on purpose, show the test failing, then restore the code. If you can't make it fail, delete the test.

## Tidy First: structural vs behavioural

Every change is one of two kinds:

- **Structural:** moves code around without changing what it does: rename, extract, inline, move. All tests pass before and after.
- **Behavioural:** adds or changes functionality.

Rules:

- Never mix the two in one commit.
- When a change needs both, make the structural change first, commit it, then make the behavioural change.
- Run the tests before and after every structural change to prove the behaviour is the same.

## Refactoring

- Refactor only when everything is green.
- Use named refactorings (Extract Function, Rename Variable, Inline, Move) and do one at a time.
- Run the tests after every step.
- Do the refactorings that remove duplication or make the code clearer first.

## Code quality

- Remove duplication ruthlessly.
- Show intent through names and structure.
- Make dependencies explicit. Inject collaborators instead of reaching for globals.
- Keep functions small and focused on one job.
- Keep state and side effects to a minimum.
- Use the simplest solution that could possibly work.

## Tests

- Test behaviour through the public API (what the caller gets back), not private details.
- Name tests as a sentence about behaviour: `returns 'not covered' when the payer says no`.
- Assert exact values, and make failure messages clear. Avoid `toBeDefined()`, `toBeTruthy()` and snapshot-only tests.
- Don't use the real network, filesystem or clock in tests. Use the hand-written fakes in `src/` and `vi.useFakeTimers()`.
- Only check call counts or arguments when the call *is* the behaviour, for example retries.
- When a new feature breaks the setup of older tests, fix the setup so it doesn't depend on the new behaviour (for example `maxAttempts: 1`). Don't fix it by queuing more scripted answers.

## Commits

Only commit when:

- all tests pass,
- the type check is clean, and
- the change is one logical unit.

Prefer small, frequent commits. The message says what kind of change it is:

| Prefix | Use for |
|---|---|
| `behavioral:` | A new test plus the code that makes it pass |
| `structural:` | A refactoring, with no behaviour change |
| `test:` | A test that passed with no new code. Add `(passes with no new code)`, and say in the body how you broke the code to prove it can fail |
| `docs:` | Notes, specs, `plan.md`, ticking acceptance criteria |

- The subject of a `behavioral:` commit is the test name. The body quotes the red failure message, so the history still shows each test failed first.
- Never commit to `main`. Each day has one branch and one PR.
- Don't push or open a PR unless I ask.

## Stop and ask me when

- **You're looping:** the same fix tried twice, or the tests going red → green → red.
- **You're about to add functionality I didn't ask for**, even if it looks like a sensible next step.
- **You feel tempted to cheat:** editing, skipping (`.skip`/`.only`) or deleting a test, or loosening an assertion, to get green.
- A design decision comes up: names, error types, defaults or interfaces.
- A step needs more than one test or touches more than one or two files.
