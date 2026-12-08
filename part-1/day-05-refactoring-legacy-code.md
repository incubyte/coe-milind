# Part 1 · Day 5: Refactoring Legacy Code Safely

**Date completed:** YYYY-MM-DD · **Time spent:** 3 hours

## Success criteria

| Criterion | Done? | Evidence |
|---|---|---|
| Writes characterisation tests before changing code | Yes | [Characterisation tests](#exercise-characterisation-tests): 19 tests, 100% branch coverage, all committed before touching `gilded-rose.ts` |
| Refactors in small green steps | No | [Refactoring](#exercise-refactor-in-small-green-steps) |
| Adds a feature test-first to cleaned code | No | [Conjured items](#exercise-add-conjured-items-test-first) |
| Uses AI suggestions without breaking tests | No | [AI use](#ai-use) |
| Explains why the change was safe | No | [Reflection](#reflection) |

## Key learnings

### Legacy code is code without tests

Gilded Rose works, but nothing tells me when I break it. Any change, even a "harmless" rename, is a guess. So the first job isn't to clean the code, it's to get tests around it.

**Key takeaway:** Old or messy code isn't the problem. Code with no tests is, because I can't tell if a change broke something.

### Characterisation tests

These tests record what the code **does today**, not what it should do. If the code has a bug, the test expects the bug.

- They pass straight away, so there is no red step. To prove a test can fail, I break the line it guards and check the right test goes red.
- I pick values at the edges where behaviour changes: `sellIn` 0 and 1, 10 and 11, quality 0 and 50.
- If a rule is checked in two places, it needs two tests. One test only protects one of them.

**Key takeaway:** Lock in the current behaviour first, wrong parts included. Fixing behaviour comes later, test-first, as a separate change.

### Small safe refactorings

- **Extract function:**
- **Rename:**
- **Replace conditional with polymorphism:**

### Code as documentation

_Notes from [Code As Documentation (Martin Fowler)](https://martinfowler.com/bliki/CodeAsDocumentation.html)._

## Practice: Gilded Rose kata

**Code:** [code/gilded-rose](../code/gilded-rose) · **Kata:** [Gilded Rose (Coding Dojo)](https://codingdojo.org/kata/gilded-rose/)

I took only the TypeScript files from the [kata repo](https://github.com/emilybache/GildedRose-Refactoring-Kata): [app/gilded-rose.ts](../code/gilded-rose/app/gilded-rose.ts) (unchanged) and [test/golden-master-text-test.ts](../code/gilded-rose/test/golden-master-text-test.ts), and set them up with Vitest.

```bash
cd code/gilded-rose
npm install
npm test                      # watch mode
npm run coverage              # coverage report
npm run golden-master -- 30   # print 30 days of output
```

**What I noticed in the original code:**

- **Rules are split by step, not by item.** Aged Brie's rule lives in three places: the daily change, aging `sellIn`, and the expired block.
- **Lots of "not" checks.** "If not Brie and not a pass" makes me work out which items end up in each branch.
- **Repeated checks.** "Is it Sulfuras" appears 3 times and `quality < 50` appears 4 times.
- **Order matters.** `sellIn` goes down before the expired check, so an item with `sellIn` 0 is already expired on that update.
- **`quality - quality`** is just a long way of writing `0`.

## Exercise: characterisation tests

**Tests:** [test/gilded-rose.test.ts](../code/gilded-rose/test/gilded-rose.test.ts)

- 19 tests, all green, **100% branch coverage** (35/35).
- One `test:` commit per test, all before any change to `gilded-rose.ts`.
- Expected values come from what the code does today. Where that's different from the requirements, I kept today's behaviour and listed it in [Open questions](#open-questions).

### What I tested

| Item | What I tested | Tests |
|---|---|---|
| Normal item | Goes down by 1 a day, by 2 after the sell date, never below 0 | 4 |
| Aged Brie | Goes up by 1 a day, by 2 after the sell date, never above 50 | 4 |
| Sulfuras | Never changes | 2 |
| Backstage pass | Goes up by 1, 2 or 3 as the concert gets closer, drops to 0 after it, never above 50 | 8 |
| Conjured | Works like a normal item for now (the real rule comes later) | 1 |

**Making sure the tests can fail:** these tests pass straight away, so I broke the code on purpose for each one. For example, I changed the normal item's `- 1` to `- 2` and checked that its test went red, then undid the change with `git restore`. Every test failed when its line was broken.

### What coverage didn't tell me

- **100% coverage doesn't mean every line is checked.** Coverage was already 100% before the `sellIn` 1 test. But changing the expired check from `< 0` to `< 1` still passed every test. Only breaking the code on purpose found that gap.
- **Every test uses one item.** A bug in the loop, like only updating the first item, would pass all 19 tests. The golden master uses 9 items, so I run it before and after each refactoring.

**Key takeaway:** Coverage shows what ran. Breaking the code shows what's actually tested.

## Exercise: refactor in small green steps

| # | Refactoring | Tests green? | Commit |
|---|---|---|---|
| 1 | | | |

## Exercise: add Conjured items test-first

_The failing test, the code that made it pass, and how the clean code made it easy._

## Reflection

_How I knew it was safe to change the code (for the CoE call)._

## AI use

**Characterisation tests (Claude Code):**

- **Explaining the code.** I asked it to explain the golden master output and `updateQuality`, then to check the output against the requirements. It found the Conjured gap and the unclear Aged Brie +2 rule.
- **Writing tests.** I asked for one test at a time, in my order: normal items, Aged Brie, Sulfuras, backstage passes, Conjured. For each one it also broke the code to show the test could fail.
- **What I corrected:**
  - Its first "can it fail?" check changed the wrong line (a closing `}`), so the test stayed green and proved nothing. Now I look at the changed line before trusting a green result.
  - For Sulfuras, its first break turned the check off for every item instead of on for Sulfuras, so the wrong tests failed. The wrong failures were the clue that the break was wrong, not the tests.
- **Commits.** I made every commit myself and shortened its commit messages.

**Refactoring:** _which refactorings it suggested, which I accepted or rejected, and why._

## Open questions

The code and the requirements don't match here, or the requirements don't say. I kept today's behaviour for all of these and won't change them while refactoring.

| Behaviour | Code today | Requirements | My question |
|---|---|---|---|
| Aged Brie after its sell date | +2 a day | Only "increases in quality the older it gets" | Is +2 intended, or copied from the "twice as fast" rule for normal items? |
| Which items are Conjured | No Conjured code at all | "Conjured" items | Any name starting with "Conjured", or only "Conjured Mana Cake"? |
| Quality over 50 to start with | Not fixed: Brie or a pass at 60 stays 60, a normal item at 60 goes to 59 | Never more than 50 | Can this happen, and should it be capped? |
| Negative quality to start with | Not fixed: a normal item at −3 stays −3 | Never negative | Can this happen, and should it become 0? |
| Sulfuras quality | Stays at whatever it starts with (30 stays 30) | Always 80 | Should the code force 80, or trust the input? |
| Backstage pass on concert day | At `sellIn` 1 it still goes up by 3; at `sellIn` 0 it drops to 0 | "Drops to 0 after the concert" | Is `sellIn` 0 the concert day? If so, the pass is worth 0 on the day itself. |

I checked the over-50, negative and Sulfuras rows with a quick script against the original code. They aren't in the test suite.

## Changes after review

-
