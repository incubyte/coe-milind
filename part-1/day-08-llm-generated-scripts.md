# Part 1 · Day 8 - LLM-Generated Scripts & Cost

**Date completed:** YYYY-MM-DD · **Time spent:** ~<hours>

## Success criteria
| Criterion (copied from the planner) | Done? | Evidence (link or section below) |
| --- | --- | --- |
| Generates a Playwright script from a saved page as structured output | | [Practice](#practice-generator-from-a-saved-page) |
| Validates generated scripts before real use | | [Validating generated scripts](#validating-generated-scripts) · [Exercise 1](#exercise-1-run-generated-scripts-against-day-6-fixtures) |
| Picks a model by task and escalates on failure | | [Choosing a model by task](#choosing-a-model-by-task) |
| Logs tokens and cost per request against a budget | | [Exercise 2](#exercise-2-tokens-and-cost-per-request) |
| Cuts cost with prompt caching | | [Exercise 3](#exercise-3-prompt-caching-before-and-after) |

## Key learnings

### Prompting with page structure

<!-- what part of the saved page goes in the prompt and why (HTML, accessibility tree, trimmed DOM) -->

### Structured outputs

<!-- a fixed schema so the model returns the script and its metadata, not free text -->

### Validating generated scripts

<!-- lint, type check and a dry run against a fixture before any real use -->

### Choosing a model by task

<!-- small fast model first, larger model only when validation fails -->

### Prompt caching and batch pricing

<!-- caching the fixed part of the prompt, batch pricing for repeated prompts -->

## Exercises

Code: [code/script-generator](../code/script-generator) · PR: <link>

```bash
cd code/script-generator
npm install
npm test
```

### Practice: generator from a saved page

<!-- takes a saved page and returns a Playwright script as structured output -->

### Exercise 1: run generated scripts against Day 6 fixtures

<!-- each generated script run against the Day 6 fixtures, pass or fail recorded -->

| Fixture | Model | Lint / type check | Dry run | Pass? |
| --- | --- | --- | --- | --- |
| | | | | |

### Exercise 2: tokens and cost per request

<!-- input and output tokens logged per request, cost against a budget of 7 cents per request -->

| Request | Model | Input tokens | Output tokens | Cost | Under 7¢? |
| --- | --- | --- | --- | --- | --- |
| v1/login.html | anthropic/claude-haiku-5.5 | 869 | 200 | $0.0001869 (0.019¢) | ✅ |
| v2/login.html | anthropic/claude-haiku-5.5 | 910 | 189 | $0.0001855 (0.019¢) | ✅ |

Price from OpenRouter (2026-12-14): $0.10 per million input tokens, $0.50 per million output tokens.
Cost = input × $0.0000001 + output × $0.0000005, e.g. v1: 869 × $0.0000001 + 200 × $0.0000005 = $0.0001869, the same as the `cost` OpenRouter reported in `usage`.

### Exercise 3: prompt caching before and after

<!-- caching added to the fixed part of the prompt, cost compared before and after -->

| Run | Cache write tokens | Cache read tokens | Cost | Pass rate |
| --- | --- | --- | --- | --- |
| Before caching | | | | |
| After caching | | | | |

## Reflection

<!-- which change saved the most money without lowering the pass rate? 3–6 sentences in your own words -->

Flow from saved page to validated script:

```mermaid
flowchart LR
  A[Saved page] --> B[Small model]
  B --> C[Script + metadata]
  C --> D{Lint, type check, dry run}
  D -->|pass| E[Ready to use]
  D -->|fail| F[Larger model]
  F --> C
```

## AI use

<!-- which tools, for what, and what you corrected -->

## Open questions

-

## Changes after review

-
