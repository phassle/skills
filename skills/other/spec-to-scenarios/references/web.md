# Web route

For a browser app tested with Playwright. The test writer is Playwright's
planner agent: it explores the running feature from a seed test and writes a
test plan, from which the tests are generated. Each section below is named
from a step in [SKILL.md](../SKILL.md).

## Inspect

Step 1. Inspect the Playwright configuration, the seed test,
fixtures/personas and the app address. A **seed test** initializes the app
state from which the planner explores.

## Environment

Step 4. Report each item as verified, missing or unverified, with its evidence:

- **App:** actual address, how it starts, and whether the feature's screens exist.
  A configured `webServer` command alone does not prove the feature runs.
  Start it for a live check only after SKILL.md step 4's safety check;
  otherwise report it as unverified with the reason.
- **Accounts:** test identities/personas for the relevant roles and tenants.
  Follow existing fixtures. Use saved authentication state only when applicable;
  keep it out of version control. Parallel tests that mutate shared account state
  need separate accounts or another established isolation strategy.
- **Data:** deterministic setup/reset or isolated fixtures, plus cleanup where
  needed. A shared seed can supply immutable reference data.
- **Outside services:** existing fakes or controlled mocks for services the team
  does not own; acceptance tests use these instead of real customer operations.
- **Seed test:** the real path and the state it establishes for the planner.

### No Playwright setup

When the repository has no Playwright configuration or seed test, add to the
brief's environment section the minimum that reaches **Ready for UI tests**,
with actual paths, commands and ports:

- `@playwright/test` installed, with a `playwright.config.ts` whose
  `webServer` runs the app's dev command on its port.
- One seed test (for example `tests/e2e/seed.spec.ts`) that opens the start
  state the scenarios share.
- A route-level fixture (`page.route`) for each outside data source the
  scenarios' Givens depend on, reusing the project's unit-test fixtures where
  they exist.

These are implementation tasks for the brief; do not build them.

## After a live check

After any browser check, read the server logs required by the repository and
report unexpected errors.

## CI contract

Step 5, brief item 6. Exact scenario-title matching, plan references, named
steps, and video/trace configuration, with helper names such as
`recordEvidence` when the project uses them. Brief item 5 names the actual
seed path.

## Handover request

Step 5. Fill in actual paths, names and the CI contract:

```text
Create a test plan for <destination-id> from <brief-path>, using <seed-path>.
Recheck the Spec on <destination-ticket-url> and refresh the brief if its
scenarios changed. Other source tickets are supporting context.
Plan one test per approved browser scenario. Its title must equal the full
scenario name, including the ID. Preserve its tags.
Copy each Given/When/Then/And/But line word for word as a named test step;
describe executable UI actions underneath it without changing the expectation.
Use user-facing locators and web-first assertions. Follow the environment and
CI evidence contract in the brief, including recording and runner requirements.
Keep tests independent and use the project's fakes or mocks.
List newly discovered requirement gaps separately for a product decision.
```

## Ready for UI tests

Step 5's classification. The running feature, the seed test, the identities
and the data are verified. The planner's plan needs review before tests are
generated from it.
