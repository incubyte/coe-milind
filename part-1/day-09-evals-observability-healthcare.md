# Part 1 · Day 9 - Evals & Observability & US Healthcare Primer

Date completed: 2026-12-15 · Time spent: 8 hours

## Success criteria

| Criterion (copied from the planner) | Done? | Evidence (link or section below) |
| --- | --- | --- |
| Builds a golden set with expected results | Yes | [Practice](#practice-golden-set) |
| Runs evals that report success rate and cost | Yes | [Exercise 1](#exercise-1-eval-runner) |
| Traces a failure by request ID | Yes | [Exercise 2](#exercise-2-request-id-tracing) |
| Explains eligibility checks and payer portals | Yes | [Eligibility checks](#eligibility-checks-and-payer-portals) |
| Explains why test data must be fake under HIPAA | Yes | [HIPAA](#hipaa-and-test-data) |

## Key learnings

### Evals

An eval is a fixed set of cases with a clear pass rule that you run again after every change. Mine doesn't do that yet: I run it by hand, and it isn't part of the normal check because every run costs money. The pass rule matters more than I expected. My first rule only checked that the browser ended on the eligibility page, and a script could pass just by opening that page directly, without logging in. Now the page only shows its heading after a real login, so the rule checks both the URL and the heading.

### Measuring an LLM pipeline

I track three numbers per run: how many cases pass, the average cost per page and the average time per page. One run isn't enough to judge a change. Two runs with the same model and the same prompt gave 5 and 6 out of 10, so a one-case difference can just be the model being random.

### Workflow vs agent

A workflow runs the model through steps I wrote in code. An agent decides its own steps and tools in a loop. Start with the simplest thing that works and only add complexity when it clearly gets better results. My script generator is a workflow: one model call, then a fixed run and check, which keeps it cheap, predictable and easy to eval.

### Eligibility checks and payer portals

An eligibility check asks the payer whether a patient's insurance is active and what it covers. It's a standard electronic request and reply that comes back in a few seconds. Practices still log into payer portals because some details are missing from the reply, especially for dental, and some small payers don't support the electronic check at all. Portals are slow and every payer's site is different, which is why scripts that drive them break easily.

For a dental patient, the front desk wants to know: is the plan active, how much of the deductible and the annual maximum is left, what percentage is covered for preventive, basic and major work, the frequency limits, and any waiting periods. The electronic reply often leaves out exactly these dental details, which is why staff still open the payer portal.

### Revenue cycle

It is the path from booking a visit to getting paid: registration, eligibility check, coding, sending the claim, the payer's decision and payment, billing the patient, then chasing anything unpaid. Eligibility comes right after registration and before the visit. Getting it wrong there leads to denied claims later.

### HIPAA and test data

PHI is any health information that can be linked to a person, like a name, birth date, member ID or address together with care or insurance details. Practices, payers and the vendors working for them have to protect it. Using fake data in tests means none of that can leak through logs, prompts sent to a model or committed files.

In my own work this matters in two places. Every page is sent in a prompt to an outside model provider (DeepSeek), and sending real PHI there would need a business associate agreement (BAA) with them. And my eval log stores whole pages and generated scripts, which is only safe because the data in them is fake.

## Exercises

Code: [code/script-generator](../code/script-generator) · PR: [#10](https://github.com/incubyte/coe-milind/pull/10)

### Practice: golden set

I made 10 fake login pages. Each one changes a single thing from the basic page, so when a case fails I know what caused it:

1. Basic page with labels and a "Sign in" button
2. Placeholders only, no labels
3. Hidden accessibility labels instead of visible ones
4. The button says "Log in"
5. Email field instead of username
6. An extra "Remember me" checkbox
7. Password field comes first
8. A search form above the login form
9. A different kind of submit button
10. A made-up payer portal, "Bright Smile Dental", with a nav bar and footer

Every page expects the same result: log in and land on the eligibility page. Everything is fake: the user is frontdesk with password Test-1234, and the payer is made up. There's no real patient data anywhere.

I checked with a script that each page logs in with the right password, shows an error with a wrong one, and that skipping the login fails.

### Exercise 1: eval runner

One command serves the golden pages locally, asks the model to write a login script for each page, runs that script in a real browser and checks the pass rule. At the end it prints the totals.

I switched the model from OpenRouter to DeepSeek Flash because I have a DeepSeek key. DeepSeek doesn't tell you the cost, so I work it out from the token counts using their peak prices. That means the real cost may be lower.

| Run | Passed | Average cost per page | Average time per page |
| --- | --- | --- | --- |
| 1 | 5 of 10 | $0.00087 | 5.5 s |
| 2 | 6 of 10 | $0.00081 | 4.2 s |

Running all 10 pages costs less than one cent. DeepSeek also cached part of the prompt on its own, without me asking. On Day 8, caching saved nothing.

The failures came from the scripts, not the pages. The model kept doing things nobody asked for: it waited for an error message after a successful login, used things the runner doesn't give it, wrote TypeScript when the runner runs plain JavaScript, and added its own wrong-password test. Most of this could be fixed by being clearer in the prompt.

One more thing I noticed: every script typed the right username and password, even though the prompt never gives them. The model reads them from the page's own code. A real payer portal checks the password on the server, so my eval is easier than real life right now.

### Exercise 2: request ID tracing

Every run gets its own request ID. It's written once when the model is called and once when the result is recorded, so searching the log for one ID shows the whole story of that run.

At first the log didn't include the script the model wrote, so I could see that a case failed but not which line broke. I added the script to the log and ran everything again.

Then I traced the failed "Log in" button page from run 2:

| Step | What the log showed |
| --- | --- |
| Model call | Answered for $0.00063 |
| Script run | Failed after 3.6 s |
| Error | The script used a test check that the runner doesn't provide |
| Cause | The model added a wrong-password test the prompt never asked for, and that test needed the missing check |

Full log: [evals/last-run.log](../code/script-generator/evals/last-run.log)

## Reflection

A dental eligibility check starts with a quick electronic question to the payer: is this patient's plan active? The reply often misses what dental offices actually need, like the deductible and annual maximum left, the coverage percentages for preventive, basic and major work, frequency limits and waiting periods, so staff log into the payer portal to fill the gaps, and that's the part we're trying to automate. Under HIPAA any of that tied to a real patient is PHI, so test data has to be fake: my prompts go to an outside model and my logs keep whole pages, and neither is safe with real data. What was new to me is how much the pass rule matters, since my first one let a script pass without logging in. The eval also caught bugs in my own prompt, like never saying the script only gets the page and runs as plain JavaScript.

## AI use

I help planning golden pages, chose DeepSeek as the model. It caught the gap where a script could skip the login and still pass.
I help him writing exercise section in doc.

## Open questions

- How do I stop the model from reading the password from the page? Should the login check move off the page, with the runner passing the credentials in?
- Should the prompt list what the script can't use, or is it better to give the runner more of what the model expects?

## Changes after review
