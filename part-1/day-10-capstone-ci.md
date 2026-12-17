# Part 1 · Day 10 - Capstone & CI

**Date completed:** 2026-12-17 · **Time spent:** ~ 7 Hours

## Success criteria

| Criterion (copied from the planner) | Done? | Evidence (link or section below) |
| --- | --- | --- |
| Has CI running tests and evals on every pull request | Yes | [Practice](#practice-github-actions) |
| Delivers a working end-to-end slice built test-first | Yes | [Capstone](#capstone-end-to-end-slice) |
| Reports success rate and cost per request | Yes | [Report](#capstone-report) |
| Relates own work to DORA metrics | Yes | [Exercise](#exercise-dora-metrics) |
| Presents the capstone clearly | Outline ready; presenting in the CoE call | [Presentation](#presentation) |

## Key learnings

### Continuous integration

CI runs the same checks automatically on every push: compiling and type checking, the test suites and any other automation. Only code that passed them can reach prod. It works best with small changes merged often, because a failure then points at a few lines and is quick to fix. It also stops "works on my machine", since the checks run on a clean machine from the lockfile.

### GitHub Actions

GitHub Actions runs the CI checks on the pull request itself, so a new bug, or an old one a change brings back, shows up before the PR is merged, and less breaks in prod. A workflow is a YAML file in .github/workflows: on: pull_request says when it runs, each job gets its own fresh machine, and the steps install dependencies and run the checks. My workflow has one job per package running in parallel, and the PR shows a red or green check for each.

### Evals in CI

An eval costs money and the model doesn't answer the same way twice, so it needs different rules from unit tests. My eval uses a cheap model (under a cent for 10 pages), keeps the API key in a GitHub secret, and fails only below 4 of 10. On Day 9 the same setup scored 5 and 6, so a pass mark at the usual score would fail at random.

## Exercises

Code: [code/capstone](../code/capstone) · CI: [.github/workflows](../.github/workflows) · PR: [#11](https://github.com/incubyte/coe-milind/pull/11)

### Practice: GitHub Actions

[ci.yml](../.github/workflows/ci.yml) runs on every pull request and every push to main:

- **One job per package:** npm ci, then the type check and tests. Chromium is installed for the three Playwright packages.
- **Capstone eval:** the 10 golden pages through the capstone handler with the real model.

All jobs passed on the Day 10 PR.

### Capstone: end-to-end slice

Built test-first in [handler.test.ts](../code/capstone/src/handler.test.ts): a red commit and then a green commit for each test. A request arrives on a queue, the Lambda handler picks a stored script or asks the LLM to generate one, runs it against a fixture portal and saves the result.

- **Run a stored script:** it logs in to the fixture portal and the result is saved with no model cost.
- **Generate a missing script:** the model writes one, which is run, stored for next time and its cost saved.
- **Skip a repeated request:** SQS can deliver a message twice, so a request that already has a result is skipped.
- **Report a failed message:** it goes back to the queue for a retry, then to the dead-letter queue. The rest of the batch still runs.

The tests use a real browser and fixture pages but a fake model, so they are free and give the same result every time. The real model only runs in the eval.

### Capstone report

The eval sends each of the 10 golden pages to the handler as a queue message. No script is stored, so every request asks the model (DeepSeek **deepseek-flash**) for one. CI runs it on every pull request and fails if fewer than 4 of 10 pass.

| | Result |
| --- | --- |
| Requests | 10 |
| Passed | 6 of 10 (60%) |
| Cost per request | $0.00064 |
| Total cost | $0.0064 |
| Time per request | 1.2 s to 7.6 s |

| Case | Passed | Cost |
| --- | --- | --- |
| 01 label sign-in | No | $0.00053 |
| 02 placeholder only | Yes | $0.00034 |
| 03 aria-label | Yes | $0.00043 |
| 04 "Log in" button | No | $0.00087 |
| 05 email field | Yes | $0.00041 |
| 06 remember me | No | $0.00109 |
| 07 password first | No | $0.00053 |
| 08 search and login | Yes | $0.00105 |
| 09 input submit | Yes | $0.00050 |
| 10 payer branding | Yes | $0.00067 |

This is the cost of the first request for a portal. After that the script is stored, so the next requests for the same portal cost nothing.

A failed request is sent back to the queue for a retry and ends up on the dead-letter queue. It has no saved result, so the retry isn't skipped by the idempotency check.


### Exercise: DORA metrics

I opened one branch and one PR per day, 10 in total. Each PR was merged without a real review, so the time from first commit to merge doesn't show a true lead time, and I haven't put numbers on it.

- **Lead time:** small daily PRs with small commits are quick to review and merge.
- **Change failure rate:** no merged PR needed a fix or revert. CI now checks every PR before merging.
- **Deployment frequency:** nothing is deployed, but merging daily builds the habit of shipping small pieces.
- **Time to restore:** small commits are easy to revert, and failed requests wait on the dead-letter queue to be run again.

## Presentation

About 10 minutes in the CoE call:

1. **Problem:** dental offices check eligibility by logging in to payer portals by hand; the capstone automates that.
2. **Slice:** queue message → Lambda handler → stored script, or the LLM generates one → run in the browser → save the result. I'll walk through the four tests and the red/green commits.
3. **Idempotency and dead-letter path:** a repeated request is skipped; a failed message goes back for retry and then to the dead-letter queue.
4. **CI:** the green checks on the PR and ci.yml, and why the eval's pass mark is 4 of 10.
5. **Report:** 6 of 10 passed at $0.00064 per request, and the one improvement.
6. **DORA and reflection.**

## Reflection

On a real project I would write the slices down before starting, with each test's name and what it proves, like the capstone slices, so every red/green pair is small and clear before any code. I would set up CI on the first day, not the last, so every commit is checked from the start. I'd also keep the model out of the unit tests: a fake model makes the tests free and repeatable, and the real model belongs in an eval with a pass mark that allows for its randomness.

## AI use

Claude explains each steps. I reviewed every step and made every commit myself. I wrote the first versions of the CI and GitHub Actions notes and Claude expanded them. Claude drafted the report from the eval run and the rest of these notes, which I reviewed.

## Open questions

## Changes after review
