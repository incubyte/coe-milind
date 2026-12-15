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

I ran all 10 golden pages through the generator twice with the DeepSeek Flash model. A case passes only if the generated script logs in and lands on the eligibility page.

| Run | Passed | Average cost per page | Average time per page |
| --- | --- | --- | --- |
| 1 | 5 of 10 | $0.00087 | 5.5 s |
| 2 | 6 of 10 | $0.00081 | 4.2 s |

The model and prompt were the same both times, so 5 vs 6 is the model varying between runs, not an improvement. The failures came from the scripts, not the pages: the model added extra checks nobody asked for, or used things the runner doesn't provide.

### Exercise 2: request ID tracing

Every run gets its own request ID, which is written both when the model is called and when the result is recorded. Searching the log for one ID shows the whole story of that run.

I traced the failed "Log in" button page from run 2:

| Step | What the log showed |
| --- | --- |
| Model call | Request sent and answered, cost $0.00063 |
| Script run | Failed after 3.6 s |
| Error | The script used a test check that isn't available when the runner runs it |
| Cause | The model added a wrong-password test the prompt never asked for, and that test needed the missing check |

Full log: [evals/last-run.log](../code/script-generator/evals/last-run.log)

## Reflection

Cover for the CoE call: how a dental eligibility check works and what HIPAA means for test data.

## AI use

## Open questions

## Changes after review
