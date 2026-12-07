# plan.md: Batch eligibility check, grouped by payer

Source: the batch-check rules (Day 4 exercise). Say **"go"** to do the next unmarked test.

```ts
createBatchEligibilityCheck({ aetna: aetnaClient, cigna: cignaClient })
  .checkAll([{ memberId: 'M1', payerId: 'aetna' }, { memberId: 'M3', payerId: 'cigna' }])
// => { aetna: { covered: ['M1'], notCovered: [] }, cigna: { covered: ['M3'], notCovered: [] } }
```

## Tests (smallest first)

- [x] returns {} when the member list is empty (rule 4)
- [ ] lists a covered member under its payer's covered list (rules 1, 2)
- [ ] lists a not-covered member under its payer's notCovered list (rule 2)
- [ ] asks the payer named by each member's payerId and groups the results under that payer (rules 1, 2)
- [ ] keeps members in input order within a payer's group (rule 3)
- [ ] fails with 'invalid member id' when any member ID is invalid (rule 5)
- [ ] fails with the payer's domain error when any payer check fails (rule 5)

## Out of scope

Partial results, unknown payers, duplicate members, parallel checks, totals.
