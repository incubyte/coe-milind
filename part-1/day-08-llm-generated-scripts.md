# Part 1 · Day 8 - LLM-Generated Scripts & Cost

**Date completed:** 2026-12-14 · **Time spent:** 7 hours

## Success criteria

| Criterion (copied from the planner) | Done? | Evidence (link or section below) |
| --- | --- | --- |
| Generates a Playwright script from a saved page as structured output | Yes | [Practice](#practice-generator-from-a-saved-page) |
| Validates generated scripts before real use | Yes | [Validating generated scripts](#validating-generated-scripts) · [Exercise 1](#exercise-1-run-generated-scripts-against-day-6-fixtures) |
| Picks a model by task and escalates on failure | Partly, compared models but no escalation | [Choosing a model by task](#choosing-a-model-by-task) |
| Logs tokens and cost per request against a budget | Yes | [Exercise 2](#exercise-2-tokens-and-cost-per-request) |
| Cuts cost with prompt caching | Tried, saved nothing | [Exercise 3](#exercise-3-prompt-caching-before-and-after) |

## Key learnings

### Prompting with page structure

The prompt has two parts. A system message holds the fixed instructions, which are the same for every page. A user message holds the saved page. The Day 6 fixtures are small, so sending the whole HTML was fine. A real portal page would need trimming first to keep the token count down.

### Structured outputs

I asked for JSON with three fields: the script, the target URL and the locators it uses. OpenRouter's json_schema response format with strict mode makes the model stick to that shape. I still parse and check the reply myself, because not every model honours the schema. A reply is rejected if it isn't JSON, isn't an object, misses a field or has a field of the wrong type.

### Validating generated scripts

A generated script is untrusted code, so it gets a dry run before any real use. The runner opens the target URL on a fixture page, runs the script and returns pass or fail with the error. A failing script is reported instead of crashing the run. I did not add a lint or type check step for the generated code.

### Choosing a model by task

Generating a login script from a small page is an easy task, and a free model did it as well as Haiku. Haiku added an extra sessionStorage check that depends on how the page works inside, which is less stable. The free model's real limit was its rate limit, not its quality. I didn't build escalation to a larger model, since nothing failed.

### Prompt caching and batch pricing

Caching only works when the fixed part of the prompt is above the model's minimum size. My fixed instructions are about 150 tokens, which is too small, so nothing was cached. Caching would matter with a long fixed part, like worked examples in the prompt. I didn't try batch pricing.

## Exercises

Code: [code/script-generator](../code/script-generator) · PR: [#9](https://github.com/incubyte/coe-milind/pull/9)

```bash
cd code/script-generator
npm install
npm run check
```

Result: type check is clean, 12 unit tests and 2 Playwright runner tests pass. Unit tests use a fake model, so they make no network calls and cost nothing. npm run test:llm runs the real model against the fixtures and is skipped when there is no API key.

### Practice: generator from a saved page

generateScript takes a saved page and a model and returns the script, target URL and locators. The model is an interface, so tests pass a fake and the real one is an OpenRouter client.

First real calls:

| Model | What it returned |
| --- | --- |
| Haiku (picked by accident through a typo in the env variable name) | Valid JSON, label and role locators, a wait for the URL, plus a sessionStorage check |
| Muse Ember (free) | Same locators, shorter script, no extra check |

Commits: 4cbffe2, 5c50c43 → 9a9b4d9, 3ab3e47 → 6c92e12

### Exercise 1: run generated scripts against Day 6 fixtures

The Playwright config serves the Day 6 fixtures locally, and each generated script runs against them.

| Fixture | Model | Lint / type check | Dry run | Pass? |
| --- | --- | --- | --- | --- |
| v1/login.html | Muse Ember (free) | Not run | Passed | Yes |
| v2/login.html (redesign) | Muse Ember (free) | Not run | Passed | Yes |

The v1 script added its own page.goto, which does no harm. On v2 the same locators survived the redesign, which is what Day 6 said about label and role locators. Repeated runs hit the free model's rate limit.

Commits: da0c73f → e4579f9, dfa2652 → dd2fa70, e34542b

### Exercise 2: tokens and cost per request

Each request logs prompt tokens, completion tokens, cached tokens and the cost OpenRouter reports. Budget is 7 cents per request.

| Request | Model | Input tokens | Output tokens | Cost | Under 7cents? |
| --- | --- | --- | --- | --- | --- |
| v1/login.html | anthropic/claude-haiku-5.5 | 869 | 200 | $0.0001869 (0.019cents) | Yes |
| v2/login.html | anthropic/claude-haiku-5.5 | 910 | 189 | $0.0001855 (0.019cents) | Yes |


Commit: 6208a90

### Exercise 3: prompt caching before and after

I marked the system message for caching and ran npm run test:llm twice with Haiku.

| Run | Cache write tokens | Cache read tokens | Cost | Pass rate |
| --- | --- | --- | --- | --- |
| Before (Exercise 2, no caching) | - | - | $0.0003724 for 2 requests | 2/2 |
| Run 1 with caching | 0 | 0 | $0.0003547 for 2 requests | 2/2 |
| Run 2 with caching | 0 | 0 | $0.0004537 for 2 requests | 2/2 |

Nothing was cached because the fixed part is below the minimum size. The cost moved only because the model wrote longer or shorter scripts each time.

Commit: 03c55b9

## Reflection

Caching saved nothing for me because the fixed part was only about 150 tokens, so picking the model was what mattered. In a real app, pages are much bigger, so trimming the page would save the most. Cost per working script matters more than cost per request, since a cheap model that needs retries on a bigger one can cost more. Caching helps once the fixed part is large, and batch pricing suits jobs that can wait. Free models are fine for trying things out, but their rate limits rule them out for real volume.


## AI use

Used Claude to explain the concepts and review each change. I wrote the tests and code and made the commits. Claude set up this notes template, ran npm run test:llm once when my run failed


