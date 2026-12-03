# Part 1 · Day 2 — TDD in TypeScript

**Date completed:** <yyyy-mm-dd> · **Time spent:** ~<n> hours

## Success criteria

| Criterion | Done? | Evidence |
|---|---|---|
| Follows red-green-refactor without skipping steps | Yes / Partly / No | [Commit history](#exercise-commit-after-every-green-and-refactor) |
| Chooses the next test using ZOMBIES | Yes / Partly / No | [ZOMBIES test order](#zombies-test-order) |
| Completes the kata test-first with a readable commit history | Yes / Partly / No | [String Calculator kata](#practice-string-calculator-kata) · [code](../code/string-calculator/) |
| Compares own solution with an AI solution critically | Yes / Partly / No | [AI comparison](#ai-beesdd-on-the-same-kata) |

## Key learnings

### Red-green-refactor

- **Red:** Write one small failing test. Watch it fail for the right reason.
- **Green:** Write the simplest code that makes it pass.
- **Refactor:** Clean up code and tests while everything stays green.

**Why the test comes first:** <your notes>

### ZOMBIES

A checklist for picking the next test, from simplest to hardest:

- **Z – Zero:** empty / nothing
- **O – One:** a single item
- **M – Many:** more than one
- **B – Boundaries:** edges and limits
- **I – Interfaces:** the shape of the API callers use
- **E – Exceptions:** errors and invalid input
- **S – Simple scenarios:** keep each step simple

**Key takeaway:** <your notes>

### Vitest basics

- `describe` groups related tests, `it` defines one behaviour, `expect` asserts.
- `npx vitest` runs in watch mode and re-runs tests on every save.

**Key takeaway:** <your notes>

## Exercises

### Practice: String Calculator kata

**Code:** [code/string-calculator/](../code/string-calculator/)

**How to run:**

```bash
cd code/string-calculator
npm install
npm test          # watch mode
npm run test:run  # run once
```

Steps completed:

- [ ] Empty string returns 0
- [ ] One number returns that number
- [ ] Two numbers, comma-separated, return their sum
- [ ] Any amount of numbers
- [ ] Newlines as delimiters (`"1\n2,3"` → 6)
- [ ] Custom delimiter (`"//;\n1;2"` → 3)
- [ ] Negatives throw `negatives not allowed: -1, -3`
- [ ] Numbers over 1000 are ignored
- [ ] (Optional) Delimiters of any length, multiple delimiters

#### ZOMBIES test order

| # | Test | ZOMBIES step |
|---|---|---|
| 1 | | Z |
| 2 | | O |
| 3 | | M |

### Exercise: Commit after every green and refactor

Test and code are committed separately so TDD is visible in the history: `red: …` for the failing test, `green: …` for the code that makes it pass, `refactor: …` for a cleanup with all tests green.

```text
<paste `git log --oneline` for the kata here>
```

### AI: /bee:sdd on the same kata

Ran `/bee:sdd` in a separate empty folder (`<path>`) so Claude could not see my solution.

| | Mine | Claude's |
|---|---|---|
| Number of tests | | |
| Test order / ZOMBIES use | | |
| Design | | |
| Commit history | | |

**Two things it did better:**

1.
2.

**Two things I would reject:**

1.
2.

## Reflection

**Which ZOMBIES step found a bug I would have missed:** <your notes>

## AI use

<how you used AI today>

## Open questions

-

## Changes after review

- YYYY-MM-DD: what you changed and why
