# Part 1 · Day 5: Refactoring Legacy Code Safely

Date completed: 2026-12-08 · Time spent: 5 hours

## Success criteria

| Criterion | Done? | Evidence |
|---|---|---|
| Writes characterisation tests before changing code | Yes | [Characterisation tests](#exercise-characterisation-tests): 19 tests, 100% branch coverage, committed before touching gilded-rose.ts |
| Refactors in small green steps | Yes | [Refactoring](#exercise-refactor-in-small-green-steps): 9 steps, each committed green |
| Adds a feature test-first to cleaned code | Yes | [Conjured items](#exercise-add-conjured-items-test-first): 2 red-green steps |
| Uses AI suggestions without breaking tests | Yes | [AI use](#ai-use) |
| Explains why the change was safe | Yes | [Reflection](#reflection) |

## Key learnings

### Legacy code is code without tests

Gilded Rose works, but nothing tells me when I break it. So the first job is to get tests around it, not to clean it.

### Characterisation tests

They record what the code does today, bugs included. They pass straight away, so to prove a test can fail I break the line it guards and check that test goes red. I pick values where behaviour changes: sellIn 0 and 1, 10 and 11, quality 0 and 50.

### Small safe refactorings

- Extract function: moved the loop body into updateItem, and later the 50 cap and 0 floor into increaseQuality and decreaseQuality.
- Rename: this.items[i] became item, and the name strings moved into an ItemName object.
- Replace conditional with polymorphism: I stopped at a switch with one function per item. The kata says not to touch Item, and 4 item types don't need classes yet.

One change, run everything, commit. If a step needs thinking, split it: copy first, then simplify.

### Code as documentation

_Notes from [Code As Documentation (Martin Fowler)](https://martinfowler.com/bliki/CodeAsDocumentation.html)._

## Practice: Gilded Rose kata

Code: [code/gilded-rose](../code/gilded-rose) · Kata: [Gilded Rose (Coding Dojo)](https://codingdojo.org/kata/gilded-rose/) · PR: [#6](https://github.com/incubyte/coe-milind/pull/6)

I took the TypeScript files from the [kata repo](https://github.com/emilybache/GildedRose-Refactoring-Kata) and set them up with Vitest.

```bash
cd code/gilded-rose
npm install
npm test                      # watch mode
npm run coverage              # coverage report
npm run golden-master -- 30   # print 30 days of output
```

What I noticed in the original code:

- Rules are split by step, not by item. Aged Brie's rule is in three places.
- Lots of "not" checks, like "not Brie and not a pass".
- Repeated checks: "is it Sulfuras" 3 times, quality < 50 4 times.
- sellIn goes down before the expired check, so sellIn 0 is already expired.
- quality - quality is just 0.

## Exercise: characterisation tests

Tests: [test/gilded-rose.test.ts](../code/gilded-rose/test/gilded-rose.test.ts)

19 tests with 100% branch coverage, one commit per test, all before any change to the code.

| Item | What I tested | Tests |
|---|---|---|
| Normal item | -1 a day, -2 after the sell date, never below 0 | 4 |
| Aged Brie | +1 a day, +2 after the sell date, never above 50 | 4 |
| Sulfuras | Never changes | 2 |
| Backstage pass | +1, +2 or +3 as the concert nears, 0 after it, never above 50 | 8 |
| Conjured | Same as a normal item for now | 1 |

Coverage didn't tell me everything. It was 100% before I had a sellIn 1 test, yet changing < 0 to < 1 passed every test. Only breaking the code found that. Every test also uses one item, so I run the golden master (9 items) before and after each change too.

## Exercise: refactor in small green steps

Code: [app/gilded-rose.ts](../code/gilded-rose/app/gilded-rose.ts)

After each step I ran the type check, the tests and the 30-day golden master, broke the changed lines to check a test went red, then committed.

| # | Refactoring | Commit |
|---|---|---|
| 1 | Use a local item instead of this.items[i] | 4b2ef47 |
| 2 | Move item names into an ItemName object | 5a23ef1 |
| 3 | Extract the loop body into updateItem | a6c1a37 |
| 4 | Return early for Sulfuras | a2cf8dc |
| 5 | switch on the name, one function per item, each a full copy of the old code | f11dcd2 |
| 6 | Simplify updateAgedBrie | 0a872aa |
| 7 | Simplify updateBackstagePass | 62d3dcb |
| 8 | Simplify updateNormalItem | 3b1eb69 |
| 9 | Extract increaseQuality and decreaseQuality | 5ca00fd |

Copying the old code into each function first (step 5) can't change behaviour, so I could then simplify one item per commit.

The split also opened gaps. A check that used to be shared, like sellIn < 0, became one copy per item, and each copy needs its own test. Breaking each line found 3 with no test:

| Untested line | Test added | Commit |
|---|---|---|
| Aged Brie sellIn < 0 | Brie at sellIn 1 goes up by 1 | eb007cc |
| Backstage pass first quality < 50 | Pass at 50 with 15 days left stays 50 | 0be836e |
| Normal item sellIn < 0 | Normal item at sellIn 1 goes down by 1 | 3946d11 |

All 3 pass on the original code too. Coverage was 100% throughout and didn't notice.

## Exercise: add Conjured items test-first

Rule: Conjured items lose quality twice as fast as normal items.

| Step | Test | Red | Commit |
|---|---|---|---|
| 1 | Changed the Conjured test: (3, 6) → 4 | expected 5 to be 4 | e3c4d7d |
| 2 | New test: (0, 10) → 6 | expected 7 to be 6 | 021a55b |

```ts
private updateConjuredItem(item: Item) {
  this.decreaseQuality(item);
  this.decreaseQuality(item);
  item.sellIn = item.sellIn - 1;
  if (item.sellIn < 0) {
    this.decreaseQuality(item);
    this.decreaseQuality(item);
  }
}
```

The clean code made this one new case and one new function, with the 0 floor already handled by decreaseQuality. In the original I'd have needed a "not Conjured" check in 3 places.

The golden master only changed on the Conjured line. Breaking the new lines found the same sellIn 1 gap again, so I added a test for it (f65b9e8). That makes 24 tests in total.

## Reflection

I knew each change was safe because:

- The behaviour was locked in by tests before I changed anything, and I'd seen every test fail when its line was broken.
- Each step was small enough that a red test pointed straight at the cause.
- The golden master checked many items over 30 days, which the single-item tests don't.
- After the split I broke each line again, since coverage alone missed 4 gaps.
- Behaviour changes (Conjured) came only from a failing test, never during a refactoring.

## AI use

I used Claude Code throughout.

Characterisation tests: It explained updateQuality and the golden master and checked them against the requirements. It found the Conjured gap and the unclear Aged Brie +2 rule.


## Open questions

I kept today's behaviour for all of these.

| Behaviour | Code today | Requirements | Question |
|---|---|---|---|
| Aged Brie after its sell date | +2 a day | Only "increases in quality the older it gets" | Is +2 intended? |
| Which items are Conjured | Only "Conjured Mana Cake" | "Conjured" items | Any name starting with "Conjured"? |
| Quality over 50 to start with | Brie or a pass at 60 stays 60 | Never more than 50 | Can it happen, and should it be capped? |
| Negative quality to start with | A normal item at -3 stays -3 | Never negative | Can it happen, and should it become 0? |
| Sulfuras quality | Stays as given (30 stays 30) | Always 80 | Force 80, or trust the input? |
| Backstage pass on concert day | sellIn 0 drops to 0 | "Drops to 0 after the concert" | Is sellIn 0 the concert day? |

I checked the over-50, negative and Sulfuras rows with a quick script. They aren't in the test suite.

## Changes after review

-
