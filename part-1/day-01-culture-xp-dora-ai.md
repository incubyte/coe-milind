# Part 1 · Day 1: Culture, XP, DORA & AI Setup

**Date completed:** 2026-12-02 · **Time spent:** ~5 hours

## Success criteria

| Criterion | Done? | Evidence |
|---|---|---|
| Explains Incubyte values with examples | Yes | [Incubyte values](#incubyte-values) |
| Explains core XP practices | Yes | [Extreme Programming](#extreme-programming-xp) |
| Explains why quality lowers cost | Yes | [Why quality lowers cost](#why-quality-lowers-cost) |
| Explains the four DORA metrics | Yes | [DORA metrics](#dora-metrics) |
| Has Claude Code with BEE and Learn working | Yes | [DORA quiz: 9/10](#practice-learnstart-dora-quiz) |
| Has a repository with a first pull request | Yes | PR Link |

## Key learnings

### Incubyte values

Incubyte focuses on quality, ownership, collaboration, mastery, feedback and customer satisfaction.

- **Quality:** Keep code easy to change. *e.g.* Write a failing test before fixing a bug.
- **Ownership:** Own the result, not just the ticket. *e.g.* Fix or flag a broken build, even if it isn't my code.
- **Collaboration:** Share context without being asked. *e.g.* Post updates before standup and pair on tricky changes.
- **Mastery:** Make learning a habit. *e.g.* After 5/5 on the DORA basics quiz, I took a harder round.
- **Feedback:** Be honest, kind and act on it. *e.g.* Ask reviewers what they'd change, then change it.
- **Customer satisfaction:** Solve the real problem. *e.g.* Raise risks early with a suggested fix.

### Extreme Programming (XP)

XP focuses on building software in small steps, getting frequent feedback and continuously improving code quality.

Important practices:

- **TDD:** Write a failing test, make it pass, then refactor.
- **CI:** Integrate changes frequently and run automated tests.
- **Refactoring:** Improve code without changing its behaviour.
- **Simple design:** Build only what is needed.
- **Pair programming:** Work together to improve quality.
- **Small releases:** Deliver working software frequently.
- **Collective ownership:** Anyone can improve any part of the codebase.

**Key takeaway:** Small changes and fast feedback make software easier and safer to build.

### Why quality lowers cost

Poorly structured code becomes harder to understand and modify, making every new feature more expensive.

Investing in internal quality initially saves time later by making future changes easier and reducing maintenance effort.

### DORA metrics

DORA shows delivery health through two throughput and two instability metrics.

- **Deployment Frequency (throughput):** How often we deploy. Frequent deploys mean small, low-risk changes.
- **Lead Time for Changes (throughput):** Commit to production time. Long lead time shows where work waits.
- **Change Failure Rate (instability):** Share of deploys that fail. High rate points to weak tests or big changes.
- **Time to Restore Service (instability):** How fast we recover. Use the median; outliers skew the mean.

**Key takeaway:** Small, frequent changes improve both speed and stability. Use the metrics to fix the process, not rank people.

## Exercises

### Setup: Claude Code with BEE and Learn

Successfully set up Claude Code with BEE and Learn.

### Practice: /learn:start DORA quiz

**Score:** 9/10

- Completed the quiz covering DORA metrics, throughput, stability, benchmarks and delivery bottlenecks.
- **Area to improve:** Understanding median vs. mean vs. maximum recovery time.
- **What I learned:** Median better represents typical recovery time when a few incidents take significantly longer.

### Exercise: README on DORA impact

Added a short section to the repo README linking my daily workflow (one branch and PR per day, small commits) to the four DORA metrics: [How my daily commits and PRs affect DORA](../README.md#how-my-daily-commits-and-prs-affect-dora).

## Reflection

The practices that stood out most for me were TDD and small commits. Writing a failing test first makes me think about behaviour before code, and each small commit becomes a safe checkpoint that is easy to review or revert. Together they give fast feedback: I know within minutes if something broke, not days later.

One important shift in my thinking was understanding that we don't need to wait for an entire feature to be complete before integrating it. We can integrate small, working changes and use feature flags when needed.

## AI use

Used Claude Code with BEE and Learn to explore concepts, practise through the DORA quiz and identify gaps in my understanding.

## Open questions

- Even with a good plan, requirements often change mid-way, and behaviour we already built and tested has to change or be reverted. How do TDD and XP handle this in practice? When a requirement changes, do we update the existing tests first, and how do we stop the test suite from becoming a cost that slows the change down?
- In legacy code, behaviour is often unclear or undocumented, but TDD starts from a clear expected behaviour. How do we introduce TDD into such code: do we first write tests that capture what the code does today, even if that behaviour may be wrong?

## Changes after review
