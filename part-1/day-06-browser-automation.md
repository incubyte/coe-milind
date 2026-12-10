# Part 1 · Day 6 - Browser Automation Done Well

**Date completed:** 2026-12-10 · **Time spent:** 8 hours

## Success criteria
| Criterion (copied from the planner) | Done? | Evidence (link or section below) |
| --- | --- | --- |
| Explains when to use Playwright or Puppeteer | Yes | [Playwright vs Puppeteer](#playwright-vs-puppeteer) |
| Uses resilient locators | Yes | [Exercise 1](#exercise-1-scraper-test-first) · [Exercise 2](#exercise-2-survive-a-layout-change) |
| Waits on page state instead of sleeps | Yes | [Exercise 1](#exercise-1-scraper-test-first) · [Exercise 2](#exercise-2-survive-a-layout-change) |
| Tests a scraper against fixtures and HAR replay | Yes | [Exercise 1](#exercise-1-scraper-test-first) · [Exercise 3](#exercise-3-record-and-replay-a-har): 8 tests pass |
| Handles a layout change without rewriting the scraper | Yes | [Exercise 2](#exercise-2-survive-a-layout-change) |

## Key learnings

### Playwright vs Puppeteer

Puppeteer is fine for quick Chrome-only stuff like a screenshot or a PDF. Playwright gives more on top: 3 browsers, its own test runner, locators that wait on their own, routeFromHAR and traces. I wanted a scraper with tests, so Playwright was the easy pick. Honestly I only launched Puppeteer once during setup, so this part is more reading than doing.

### Resilient locators

Go role -> label -> text -> test-id, and skip CSS paths. Text alone isn't always enough: getByText('Sign in') matched 2 elements on my login page. Role vs test-id depends on who owns the HTML. If I can't touch it , role and label are the best bet. If it's our own app, a test-id is fine.

### Waiting on page state

expect is for tests, waitFor is for the code being tested. I mixed these up in login at first. .or() is handy for "wait for A or B", like results or an error. Gotchas: allInnerTexts() doesn't wait, so it happily gave me []. And .first() just takes whatever comes first in the DOM, which can quietly be the wrong thing.

### Network interception and HAR replay

page.route let me fake a 500 in a couple of lines, no broken server needed. routeFromHAR records once with update and replays after that. notFound: 'abort' makes anything missing from the HAR fail loudly, and updateContent: 'embed' keeps it all in one file. A HAR is just a snapshot so it goes stale, and a real one can hold cookies or tokens, so check it before committing.

## Exercises

Code: [code/results-scraper](../code/results-scraper) · PR: [#7](https://github.com/incubyte/coe-milind/pull/7)

```bash
cd code/results-scraper
npm install
npx playwright install chromium
npm test                    
npm run fixtures 
```

### Practice: local login and results fixtures

Fixtures: [fixtures/v1](../code/results-scraper/fixtures/v1) · [fixtures/v2](../code/results-scraper/fixtures/v2)

v1 is a plain portal:

- `login.html`: labelled Username and Password inputs, a Sign in button and an empty `role="alert"`. A small script accepts `demo` / `demo123` and shows "Invalid username or password" for anything else.
- `results.html`: a Results heading and a table captioned "Exam results" (Name, Score, Status, 4 rows). It sends you back to login if you haven't signed in.

v2 is the same portal after a redesign. It looks the same to a person, but the HTML is different. See [Exercise 2](#exercise-2-survive-a-layout-change).

Playwright starts `http-server` on port 4321 before the tests, so the pages load over real HTTP. HAR recording needs that.

### Exercise 1: scraper, test-first

Scraper: [src/scraper.ts](../code/results-scraper/src/scraper.ts) · Tests: [tests/scraper.spec.ts](../code/results-scraper/tests/scraper.spec.ts)

| Behaviour | Red | Test | Code |
| --- | --- | --- | --- |
| Logs in and lands on Results | `element(s) not found` waiting for the Results heading | 3350084 | 7b7bbe2 |
| Wrong password throws the page's message | `Received promise resolved instead of rejected` | ff501b1 | 5089cc5 |
| Reads the table into `{ name, score, status }` rows | expected 4 rows, received `Array []` | b194f9f | 89b60cd |

The scraper finds inputs by label, the button and table by role and name, and columns by header text. After signing in, it waits for the Results heading or an error, whichever comes first.

Two corrections along the way:

- My first test asked for the Results heading *without* logging in. The page is built to redirect, so it was red for the wrong reason. I rewrote it as the login test above.
- I had used `expect` inside `login`. That is a test assertion, so a hung page would have failed with a test message. I changed it to `waitFor()` (6a053ea).

### Exercise 2: survive a layout change

The same 3 tests run against v1 and v2 in a loop (75e9059), so each version gets 3 tests. Then I changed v2 one thing at a time:

| v2 change | Commit | Scraper changed? |
| --- | --- | --- |
| Inputs wrapped in `div`s, ids renamed | d75146b | No |
| `<button>` replaced by `<input type="submit">` | 95efdad | No |
| Columns reordered to Status, Name, Score | 7e3456b | No |
| "Upcoming exams" table added above the results | 5dcd080 | No |
| Rows loaded 1 s late with `fetch('results.json')` | a4d55ea | Yes, one wait (9cd84b3) |

Late loading returned `Array []` with no error. After the wait, the v1 table test takes about 0.35 s and v2 about 1.7 s, each only as long as its page needs.

For contrast, [spikes/brittle-scraper.ts](../code/results-scraper/spikes/brittle-scraper.ts) does the same job with ids, tag names, table position, `nth-child` columns and a 500 ms sleep (f5e8efe):

```
> npx tsx spikes/brittle-scraper.ts v1
v1: [
  { name: 'Asha', score: 82, status: 'Pass' },
  { name: 'Ben', score: 45, status: 'Fail' },
  { name: 'Chen', score: 91, status: 'Pass' },
  { name: 'Dana', score: 38, status: 'Fail' }
]

> npx tsx spikes/brittle-scraper.ts v2
v2 failed: locator.fill: Timeout 5000ms exceeded.
  - waiting for locator('#username')
```

It breaks at the first step on v2. Its other lines would break too:

| Fragile line | v2 change that breaks it | Result |
| --- | --- | --- |
| `button[type=submit]` | Button is now an `<input>` | Timeout |
| `locator('table').first()` | Extra table added above | Reads the wrong table |
| `td:nth-child(1..3)` | Columns reordered | Fields swapped, name = "Pass" |
| `waitForTimeout(500)` | Rows arrive after 1000 ms | Empty list, no error |

The last three return wrong data without an error.

### Exercise 3: record and replay a HAR

Test: [tests/har.spec.ts](../code/results-scraper/tests/har.spec.ts) · HAR: [hars/v2.har](../code/results-scraper/hars/v2.har) · Commit: 3ffc25e

One test records or replays, chosen by an environment variable:

```ts
await page.routeFromHAR('hars/v2.har', {
  url: '**/v2/**',
  update: !!process.env.UPDATE_HAR,
  updateContent: 'embed',
  notFound: 'abort',
});
```

The HAR holds 3 requests: `login.html`, `results.html` and `results.json`. `NO_SERVER=1` turns off the fixture server in `playwright.config.ts`, so a pass proves the HAR alone is enough:

```
> $env:NO_SERVER='1'; npx playwright test tests/har.spec.ts
  ok 1 [chromium] › tests\har.spec.ts:4:1 › scrapes the results from a recorded HAR (1.7s)
  1 passed (2.5s)
```

It passed with no new scraper code, since the scraper didn't change. The first recording saved the page bodies as 3 separate files next to `v2.har`, and only `v2.har` was staged. It would have passed for me and failed for anyone else. `updateContent: 'embed'` keeps it to one file. The HAR has no cookie or authorization headers.

Server failure, with `page.route` instead of a HAR:

| Step | Commit |
| --- | --- |
| v2 shows "Could not load results" when `results.json` fails | 27a48de |
| Test: a 500 from `results.json` makes `scrapeResults` throw that message | 235cd17 |
| `scrapeResults` waits for the first row or the error | b3e8881 |
| Match only alerts with text, instead of `.first()` | d30eea5 |

Before b3e8881 the scraper waited for a row that never came, until Playwright's 30 s test timeout. Now the test finishes in about 1.7 s.

Commit 4ea236c is mislabelled: it re-records the HAR and adds `.first()` to `login`. It was already pushed, so I left it and replaced `.first()` in d30eea5.

## Reflection

Waiting properly was the new bit for me. The worst bugs today weren't crashes, they were empty lists with no error. If I did it again I'd add the "rows load late" change to v2 earlier, since that's the one that actually broke my scraper. Same idea as Days 3–5 really: test the behaviour, not the structure. On Day 5 the tests didn't care how Gilded Rose was written, and here they don't care how the HTML is laid out. Faking the 500 with page.route also felt a lot like the test doubles from Day 3.

Three ways a real portal can break a scraper, and how my tests would catch each:

| How it breaks | Test that catches it |
| --- | --- |
| The HTML or layout changes | The v1/v2 loop runs the same 3 tests on both versions |
| Data loads slowly | The v2 table test, which got `[]` before the wait |
| The server fails | The 500 test, using `page.route` |

## AI use

Claude set up the project in 63d5139 (Playwright, Puppeteer, the config). I wrote the fixtures, tests and scraper. What the reviews caught:

- Fixture commits should be chore:, not test:.
- expect inside login should be waitFor.
- The first HAR left its body files unstaged, so it would only pass on my machine.
- Summarise exercise in this doc.


## Open questions

-"What do teams usually use for automation tests, resilient locators or test-id/specific ids

## Changes after review

-


