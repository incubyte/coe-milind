# Part 1 · Day 9 - Evals & Observability & US Healthcare Primer

**Date completed:** YYYY-MM-DD · **Time spent:** ~<hours>

## Success criteria

| Criterion (copied from the planner) | Done? | Evidence (link or section below) |
| --- | --- | --- |
| Builds a golden set with expected results | | [Practice](#practice-golden-set) |
| Runs evals that report success rate and cost | | [Exercise 1](#exercise-1-eval-runner) |
| Traces a failure by request ID | | [Exercise 2](#exercise-2-request-id-tracing) |
| Explains eligibility checks and payer portals | | [Eligibility checks](#eligibility-checks-and-payer-portals) |
| Explains why test data must be fake under HIPAA | | [HIPAA](#hipaa-and-test-data) |

## Key learnings

### Evals

Fixed test cases with clear pass rules, run on every change.

### Measuring an LLM pipeline

Success rate, cost per run, time per run.

### Workflow vs agent

When a workflow beats an agent, and why simple beats clever.

### Eligibility checks and payer portals

What an eligibility check is and why practices still use payer portals.

### Revenue cycle

The US healthcare revenue cycle and where eligibility fits.

### HIPAA and test data

What PHI is and why test data must be fake.

## Exercises

Code: [code/script-generator](../code/script-generator) · PR:

### Practice: golden set

At least ten saved pages, each with its expected result.

### Exercise 1: eval runner

Score the Day 8 generator on the golden set; print success rate and average cost.

### Exercise 2: request ID tracing

Log each run with a request ID and trace one failure end to end.

## Reflection

Cover for the CoE call: how a dental eligibility check works and what HIPAA means for test data.

## AI use

## Open questions

## Changes after review
