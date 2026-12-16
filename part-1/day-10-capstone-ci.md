# Part 1 · Day 10 - Capstone & CI

**Date completed:** YYYY-MM-DD · **Time spent:** ~<hours>

## Success criteria

| Criterion (copied from the planner) | Done? | Evidence (link or section below) |
| --- | --- | --- |
| Has CI running tests and evals on every pull request | | [Practice](#practice-github-actions) |
| Delivers a working end-to-end slice built test-first | | [Capstone](#capstone-end-to-end-slice) |
| Reports success rate and cost per request | | [Report](#capstone-report) |
| Relates own work to DORA metrics | | [Exercise](#exercise-dora-metrics) |
| Presents the capstone clearly | | [Presentation](#presentation) |

## Key learnings

### Continuous integration

What CI is and why every push should run the tests.

### GitHub Actions

Workflows, jobs and steps; running type checks, tests and evals on every pull request.

### Evals in CI

How to run a paid, non-deterministic eval on every PR without it being flaky or expensive.

## Exercises

Code: [code/capstone](../code/capstone) · CI: [.github/workflows](../.github/workflows) · PR:

### Practice: GitHub Actions

A workflow that runs type checks, tests and evals on every pull request.

### Capstone: end-to-end slice

Built test-first: a request arrives on a queue, a Lambda handler picks a stored script or asks the LLM to generate one, runs it against a fixture portal and returns the result. Includes idempotency and a dead-letter path.

### Capstone report

Success rate, cost per request and one improvement I would make next.

### Exercise: DORA metrics

Link my pull requests to lead time and change failure rate for this plan.

## Presentation

Walk through the capstone and its report in the CoE call.

## Reflection

What I would do differently with TDD and AI on a real project.

## AI use

## Open questions

## Changes after review
