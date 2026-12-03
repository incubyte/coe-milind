# Part 1 · Day 2: TDD in TypeScript

**Date completed:** 2026-12-03 · **Time spent:** 5 hours

## Success criteria

| Criterion | Done? | Evidence |
|---|---|---|
| Follows red-green-refactor without skipping steps | Partly | [Commit history](#exercise-commit-after-every-green-and-refactor): 12 green commits have no preceding red commit |
| Chooses the next test using ZOMBIES | Yes | [ZOMBIES test order](#zombies-test-order) |
| Completes the kata test-first with a readable commit history | Yes | [String Calculator kata](#practice-string-calculator-kata) · [Code](../code/string-calculator/) |
| Compares own solution with an AI solution critically | Yes | [AI comparison](#ai-beesdd-on-the-same-kata) |

## Key learnings

### Red-Green-Refactor

- **Red:** Write one small failing test and verify that it fails for the expected reason.
- **Green:** Write the simplest implementation that makes the test pass.
- **Refactor:** Improve the code or tests without changing existing behaviour. All tests must remain green.

**Why test first:** Tests define expected behaviour before implementation. This provides immediate feedback on whether the code meets those expectations and helps prevent unintended regressions.

**Key takeaway:** Every new behaviour should normally start with a failing test. Refactoring improves existing code without introducing new behaviour.

### ZOMBIES

A checklist for choosing the next behaviour to test:

- **Z – Zero:** Empty input or nothing.
- **O – One:** A single item.
- **M – Many:** Multiple items.
- **B – Boundaries:** Edges, limits and unusual combinations.
- **I – Interfaces:** How callers interact with the function or module.
- **E – Exceptions:** Invalid inputs and expected errors.
- **S – Simple scenarios:** Keep individual scenarios straightforward.

**Key takeaway:** Start with simple behaviours and gradually explore multiple inputs, boundaries, interfaces and exceptions. ZOMBIES is a test-selection guideline, not a mandatory sequence. Categories can overlap depending on the behaviour being tested.

### Vitest basics

- `describe` groups related tests.
- `it` defines an individual behaviour.
- `expect` asserts the expected result.
- `npx vitest` runs tests in watch mode and re-runs them on changes.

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

**Original kata requirements (Roy Osherove):**

- [x] 1. Empty string returns 0; one or two comma-separated numbers return their sum.
- [x] 2. Support any amount of numbers.
- [x] 3. Support newlines as delimiters (`"1\n2,3"` → 6).
- [x] 4. Support custom delimiters (`"//;\n1;2"` → 3).
- [x] 5. Reject negative numbers with an exception.
- [x] 6. List all negative numbers in the exception.
- [x] 7. Ignore numbers greater than 1000; 1000 counts.
- [x] 8. Support delimiters of any length.
- [x] 9. Support multiple delimiters.
- [x] 10. Support multiple delimiters of different lengths, matching the longest first.

**My extensions (not part of the original kata):**

- Spaces around numbers (`" 1, 2 "`).
- Leading zeros (`"001,02"`).
- Decimal calculations with precision up to five decimal places.
- Trailing delimiters (`"1,2,"`).
- Empty items (`"1,,2"`).
- Non-numeric string input (`"abc"`).

**Result:** 29 tests, all passing, no TypeScript errors (`npx tsc --noEmit`).

### ZOMBIES test order

One or two tests per step, in the order I wrote them. All 29 tests are in [the test file](../code/string-calculator/src/stringCalculator.test.ts).

| Test | Example | ZOMBIES |
|---|---|---|
| Empty string | `""` → 0 | Z |
| One number | `"7"` → 7 | O |
| Two, then three numbers | `"5,9"` → 14, `"1,2,3"` → 6 | M |
| Newline delimiter | `"1\n2,3"` → 6 | M |
| Custom delimiter | `"//;\n1;2"` → 3 | M |
| Decimals, trailing comma | `"0.1,0.2"` → 0.3, `"1,2,"` → 3 | B |
| 1000 limit | `"2,1000"` → 1002, `"2,1001"` → 2 | B |
| Overlapping delimiters | `"//[*][*%]\n1*%2*3"` → 6 | B |
| Delimiter of any length | `"//[***]\n1***2***3"` → 6 | I |
| Negative numbers | `"-1,2,-3"` → `negatives not allowed: -1, -3` | E |

**Additional extension tests:**

| Test | Example | ZOMBIES |
|---|---|---|
| Spaces around numbers | `" 1, 2 "` | B |
| Leading zeros | `"001,02"` | B |
| Decimal precision | `"0.1,0.2"` | B |
| Trailing delimiter | `"1,2,"` | B |
| Empty items | `"1,,2"` | B |
| Non-numeric string | `"abc"` | E / B |

Three planned tests already passed without requiring new code, so I did not include them as separate red-green cycles: `"//;\n1"`, `"//.\n1.2"` and `"//[**][%%]\n1**2%%3"`.

### Exercise: Commit after every green and refactor

Tests and implementation were committed separately:

- `red:` New failing test.
- `green:` Implementation that makes the test pass.
- `refactor:` Cleanup while all tests remain green.

**Total:** 48 commits after the setup commit.

[Commit history on GitHub](https://github.com/incubyte/coe-milind/commits/main/code/string-calculator)

Or inspect locally:

```bash
git log --oneline --reverse -- code/string-calculator
```

**Gaps identified during review:**

- 12 `green:` commits have no preceding `red:` commit. Some tests passed immediately or were committed alongside their implementation. Examples: `8b6b850` (many numbers), `09110d3` (spaces) and `0806cfb` (`-0`).
- `10eea70 refactor: added support for numbers with 5 decimal places` introduces new behaviour. It should have been a red-green pair, not a refactor.

**Learning:** Passing tests alone does not demonstrate TDD. The commit history should show that a failing test drove each new behaviour.

Going forward, I will write and run the failing test before implementing new behaviour and keep refactoring commits limited to code improvements.

### AI: /bee:sdd on the same kata

Claude Code solved the same kata in a separate folder using `/bee:sdd`.

| Comparison | Mine | Claude's |
|---|---|---|
| Tests | 29 `it` blocks; some check several cases | 41 `it` blocks, generally one check each |
| Design | 38 lines: `add`, `splitHeader`, `splitOnEach` | 29 lines: `add`, `splitNumbers`, `parseDelimiters`, `splitOnEach` |
| Negative numbers | Throws and lists every negative | Sums negatives; no exception tests |
| Extensions | Decimals to 5 places, spaces, empty items and trailing delimiters | None |
| Commit history | 48 red, green and refactor commits | No Git history available |

The AI's test-first process could not be independently verified because its solution had no Git history.

**Behaviour comparison:** On the same 22 inputs, both implementations agree on 19.

| Input | Mine | Claude's |
|---|---|---|
| `"1,-2"` | Throws `negatives not allowed: -2` | -1 |
| `"-1,2,-3"` | Throws `negatives not allowed: -1, -3` | -2 |
| `"0.1,0.2"` | 0.3 | 0.30000000000000004 |

**Two things AI did better:**

1. **Test isolation:** Each test focused on one behaviour, making failures easier to identify.
2. **Test coverage:** It covered more boundary scenarios than my implementation.

**Two things I would reject:**

1. **Incorrect behaviour:** It summed negative numbers instead of throwing the required exception.
2. **Floating-point precision:** It returned `0.30000000000000004` instead of the expected decimal result.

**Key takeaway:** AI can produce well-structured tests and concise implementations, but its output still needs to be evaluated against the actual requirements. More tests or cleaner code do not automatically mean correct behaviour.

## Reflection

**Which ZOMBIES step found a bug I would have missed?**

Boundaries. Testing overlapping delimiters exposed the importance of matching longer delimiters first. Otherwise, shorter delimiters could split the input incorrectly.

I also learned that having passing tests is not enough to demonstrate TDD. The development process and commit history must show that tests drove implementation.

## AI use

- Wrote the function implementation for kata steps 1–3.
- For steps 4–10, modified and refactored the existing implementation to support new requirements.
- Used `/bee:sdd` in a separate folder to generate an independent AI solution.
- Claude Code reconstructed its earlier solution from the saved session log for comparison because the AI folder had no Git history.
- Used Claude Code to compare both implementations and identify behavioural differences.

## Open questions

- How should I decide whether a change requires a new test or is simply a refactoring of existing behaviour?
- How can I systematically identify missing edge cases without relying only on manually selected inputs?

## Changes after review

- Ensure every new behaviour starts with a failing test.
- Keep individual tests focused on one behaviour.
- Separate implementation changes from refactoring commits.
- Improve boundary test coverage.
- Verify AI-generated tests and implementation against the original requirements rather than relying on test count alone.