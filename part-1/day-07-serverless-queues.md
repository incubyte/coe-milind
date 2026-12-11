# Part 1 · Day 7 - Serverless & Queues

**Date completed:** 2026-12-11 · **Time spent:** 6 hours

## Success criteria

| Criterion (copied from the planner) | Done? | Evidence (link or section below) |
| --- | --- | --- |
| Explains handler event timeout and cold start | Yes | [How Lambda runs a function](#how-lambda-runs-a-function) |
| Tests a Lambda handler locally | Yes | [Exercise 1](#exercise-1-test-the-handler-locally): 34 tests pass |
| Reports partial batch failures correctly | Yes | [Exercise 2](#exercise-2-one-bad-message-in-a-batch) |
| Explains dead-letter queues and maxReceiveCount | Yes | [Dead-letter queues and maxReceiveCount](#dead-letter-queues-and-maxreceivecount) |
| Makes a handler idempotent | Yes | [Exercise 3](#exercise-3-idempotency-key) |

## Key learnings

### How Lambda runs a function

Lambda runs a handler when it gets an event, in this case an SQS event with a batch of messages. The handler has a configured timeout. If it takes longer than that or throws an error, the invocation fails. A cold start happens when Lambda needs to create a new execution environment, so the first run can take longer. Reused environments can avoid some of that startup work.

### SQS as a buffer

SQS sits between the request producer and the worker. The producer can add messages without waiting for the work to finish. Workers process messages separately, so a slow or busy worker does not block the request flow. It also helps absorb traffic spikes.

### Partial batch responses

The handler returns batchItemFailures with the message IDs that failed. SQS retries only those messages instead of retrying the whole batch. The other messages can succeed and be removed from the queue.

### Dead-letter queues and maxReceiveCount

A message that keeps failing can become a poison message and get retried again and again. A dead-letter queue gives these messages a separate place to go after they reach maxReceiveCount. They can then be inspected without blocking normal messages.

### Idempotency

SQS can deliver the same message more than once, so processing must be safe to repeat. I used requestId as the idempotency key. If the result is already stored, the handler skips the eligibility check and does not call the payer again.

## Exercises

Code: [code/eligibility-check](../code/eligibility-check) · Handler: [src/sqsHandler.ts](../code/eligibility-check/src/sqsHandler.ts) · Tests: [src/sqsHandler.test.ts](../code/eligibility-check/src/sqsHandler.test.ts) · PR: Not added

```bash
cd code/eligibility-check
npm install
npm run check
```

Result: 34 tests pass, 4 of them new handler tests. Type check is clean.

### Practice: wrap the Day 3 eligibility service in a Lambda handler

Added `createSqsHandler(checkEligibility, resultStore)`. It reads `requestId` and `memberId` from each message, checks the member with the Day 3 service and saves the result. Tests use the Day 3 fakes and a fake result store, so everything runs locally with no AWS account.

### Exercise 1: test the handler locally

| Input | Output | Commit |
| --- | --- | --- |
| Empty batch | No failures | c8f6f84 |
| One message, member covered | Result store has `R1 → covered` | 528d7bc |

### Exercise 2: one bad message in a batch

| Input | Output | Why | Commits |
| --- | --- | --- | --- |
| Body is not JSON | `msg-1` reported as failed | It can't be parsed | 35c0822 |
| Invalid member id + a good message | Only `msg-1` failed, `R2 → covered` saved | The Day 3 service rejects the id, the rest of the batch still runs | b0ea04c → f5bf601 |

Before the fix, one bad message threw out of the handler, so the whole batch would be retried.

### Exercise 3: idempotency key

| Input | Output | Why | Commits |
| --- | --- | --- | --- |
| Same `requestId` again, result already stored | Stored result kept, payer not called | The handler finds the result first and skips the work | 5bc352d → 80dd1b6 |

The current find then save approach is not atomic. Two copies processed at the same time could both call the payer. A real result store needs a conditional write to close this gap.

## Reflection

The request puts a message in SQS and Lambda reads it and processes it. If processing succeeds, the message is removed from the queue. If the handler reports a message in batchItemFailures, only that message is retried after the visibility timeout. After maxReceiveCount, SQS moves it to the DLQ. If the handler throws or times out, the whole batch can be retried. I tested this flow locally with fakes, not with a deployed AWS setup.

Flow from request to queue to Lambda to result, and where a failure ends up:

```mermaid
flowchart LR
  A[Request] --> B[SQS queue]
  B --> C[Lambda handler]
  C -->|success| D[Result store]
  C -->|reported failure| B
  C -->|throws or times out: whole batch| B
  B -->|after maxReceiveCount| E[Dead-letter queue]
```

The new part for me was that the handler is just a function and the event is just JSON, so testing it needed no AWS at all. The Day 3 setup paid off: injecting `checkEligibility` and a store meant I could reuse the real service and the same fakes. If I did it again I'd think about permanent errors earlier. Right now bad JSON and an invalid member id get retried for nothing until they reach the DLQ. The TypeScript 7 types issue also surprised me, since installing a types package used to be enough.

## AI use

Used Claude to explain the concepts and review the implementation. I wrote the tests and code and made the commits. During review I fixed the project location so the handler could import the Day 3 service. I also worked out the TypeScript 7 type loading issue from the compiler error: adding "types": ["node"] to tsconfig.json made the type check pass.

What the reviews caught:

- A stray `.` at the start of this file's title.
- The separate `serverless-queues` project couldn't reach the Day 3 service.
- The not-JSON test and its fix were written together, without showing the red first.
- The Node types change was staged together with a feature.

## Open questions

- How would a real store make find/save atomic? Would DynamoDB conditional writes do it?
- Should permanent errors, like bad JSON or an invalid id, skip the retries and go straight to the DLQ?

## Changes after review

-
