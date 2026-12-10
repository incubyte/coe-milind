# Part 1 · Day 7 - Serverless & Queues

**Date completed:** YYYY-MM-DD · **Time spent:** ~<hours>

## Success criteria
| Criterion (copied from the planner) | Done? | Evidence (link or section below) |
| --- | --- | --- |
| Explains handler event timeout and cold start | | [How Lambda runs a function](#how-lambda-runs-a-function) |
| Tests a Lambda handler locally | | [Exercise 1](#exercise-1-test-the-handler-locally) |
| Reports partial batch failures correctly | | [Exercise 2](#exercise-2-one-bad-message-in-a-batch) |
| Explains dead-letter queues and maxReceiveCount | | [Dead-letter queues and maxReceiveCount](#dead-letter-queues-and-maxreceivecount) |
| Makes a handler idempotent | | [Exercise 3](#exercise-3-idempotency-key) |

## Key learnings

### How Lambda runs a function

<!-- handler, event, timeout, cold start -->

### SQS as a buffer

<!-- why put a queue between work requests and workers -->

### Partial batch responses

<!-- batchItemFailures, so one failed message does not retry the whole batch -->

### Dead-letter queues and maxReceiveCount

<!-- stopping poison messages from looping -->

### Idempotency

<!-- why the same message can arrive twice and how to make that safe -->

## Exercises

Code: [code/eligibility-check](../code/eligibility-check) · PR: <link>

```bash
cd code/eligibility-check
npm install
npm test
```

### Practice: wrap the Day 3 eligibility service in a Lambda handler

<!-- handler that reads eligibility requests from an SQS event -->

### Exercise 1: test the handler locally

<!-- sample SQS events, no AWS account needed -->

### Exercise 2: one bad message in a batch

<!-- the bad message is reported in batchItemFailures, the rest succeed -->

### Exercise 3: idempotency key

<!-- a repeated request returns the stored result -->

## Reflection

<!-- 3–6 sentences in your own words -->

Flow from request to queue to Lambda to result, and where a failure ends up:

```mermaid
flowchart LR
  A[Request] --> B[SQS queue]
  B --> C[Lambda handler]
  C --> D[Result]
```

## AI use

<!-- which tools, for what, and what you corrected -->

## Open questions

-

## Changes after review

-
