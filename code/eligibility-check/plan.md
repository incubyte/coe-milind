# plan.md: Batch eligibility check, grouped by payer

Source: the batch-check rules (Day 4 exercise). Say **"go"** to do the next unmarked test.

```ts
createBatchEligibilityCheck({ aetna: aetnaClient, cigna: cignaClient })
  .checkAll([{ memberId: 'M1', payerId: 'aetna' }, { memberId: 'M3', payerId: 'cigna' }])
// => { aetna: { covered: ['M1'], notCovered: [] }, cigna: { covered: ['M3'], notCovered: [] } }
```

## Tests (smallest first)

- [x] returns {} when the member list is empty (rule 4)
- [x] lists a covered member under its payer's covered list (rules 1, 2)
- [x] lists a not-covered member under its payer's notCovered list (rule 2)
- [x] asks the payer named by each member's payerId and groups the results under that payer (rules 1, 2)
- [x] leaves out a configured payer that has no members in the list (rules 2, 4)
- [x] keeps members in input order within a payer's group (rule 3)
- [x] fails with 'invalid member id' when any member ID is invalid (rule 5)
- [x] fails with the payer's domain error when any payer check fails, passing the injected options to each check (rule 5)

## Decisions

- `createBatchEligibilityCheck(payers, options?)` lives in `src/eligibilityCheck.ts`. `options` is the single check's `{ timeoutMs, maxAttempts }` (defaults 2000 ms, 3), passed to every member's check. Tests show the options are passed through; they don't re-test timeout or retry.
- Only payers that appear in the input get a key. Configured payers with no members are left out, so an empty list gives `{}`.

## Out of scope

Partial results, unknown payers, duplicate members, parallel checks, totals.
