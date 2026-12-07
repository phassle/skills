---
name: spec-to-scenarios
description: "Prepare acceptance scenarios for a web or Windows desktop app and save the Gherkin in the Spec on the user's chosen ticket, with a brief for whoever writes the UI tests."
disable-model-invocation: true
metadata:
  version: 0.3.0
---

# Spec to scenarios

The outcome is agreed Gherkin saved in the Spec on the ticket the user designates,
with a brief as a handover copy for whoever writes the UI tests. Work only on
the gaps, using Matt Pocock's skills for questioning and domain modeling.

Input: a destination-ticket identifier or URL, with requirements from that
ticket, another source ticket, or pasted text. A source ticket provides context;
the destination ticket is where the resulting Spec/Gherkin is saved. They may
be the same ticket when the user designates it.
Invoke as `/spec-to-scenarios` in Claude or `$spec-to-scenarios` in Codex.
Use the user's language for the conversation and the project's language for scenarios.

**Draft only.** When the user asks for a draft (a dry run, "just testing",
"don't write anything"), or declines the save in step 5, run in draft-only
mode: do steps 1 to 4 as usual and read the tracker, but write nothing to it
(no description edits, comments or labels) and no glossary or ADR files; show
those changes as proposals instead. Step 5 then shows the full proposed ticket
change and the brief in chat, and writes the brief file only if the user asks.
Classify as usual and report the publication state as **unpublished (draft
only)**; the next step is a run that saves.

The chain is **Ticket → Criteria → Scenarios → Environment**. A Spec holds
requirements; implementation tickets identify which scenarios they make pass.
The **test writer** later explores the running feature and plans or writes one
UI test per scenario: Playwright's planner for a web app, a desktop UI test
skill or practice for a Windows desktop app. This skill prepares that handover; it
writes neither test code nor a test plan.

## Routes

Steps 1 to 5 are shared. What the environment needs and who the handover
addresses depend on the kind of app, so the skill has two **routes**, chosen in
step 1:

- **Web**: a browser app tested with Playwright. Route file:
  [references/web.md](references/web.md).
- **Desktop**: a Windows desktop app (`.exe`) driven through UI Automation.
  Route file: [references/desktop.md](references/desktop.md).

Once the route is chosen, read its route file and only that one. Where a step
below says "the route file", it means that file's section of the same name.

## Required skills

Before step 1, check that these Matt Pocock skills are available and their
SKILL.md files can be read. Find each by its skill name; the links show where
a sibling install puts it:

- [grill-with-docs](../grill-with-docs/SKILL.md): combines the interview and domain workflow.
- [domain-modeling](../domain-modeling/SKILL.md): terminology, glossary and architecture decisions.
- [grilling](../grilling/SKILL.md): questioning rounds; required by grill-with-docs.
- [setup-matt-pocock-skills](../setup-matt-pocock-skills/SKILL.md): finding the project's issue tracker and its configuration.

Check these locations in order; a skill found in any of them is available:

1. **Siblings** of this skill's canonical directory, following symlinks: the
   layout `npx skills add` produces.
2. **The host's skill catalog**: skills it lists by name, with or without a
   plugin prefix (such as `mattpocock-skills:grilling`).
3. **The Matt Pocock plugin's install folder**, where skills sit in category
   folders: `engineering/grill-with-docs`, `engineering/domain-modeling`,
   `engineering/setup-matt-pocock-skills` and `productivity/grilling`.

If any dependency is missing or unreadable in all three, tell the user which
skills are unavailable, what they provide and which locations were checked. Explain that
spec-to-scenarios depends on them and that they must be installed or made
readable before retrying. Stop before the interview or any Spec/glossary writes.

When all dependencies are available, load grill-with-docs and its grilling and
domain-modeling dependencies once through the host's normal skill mechanism or
by reading their SKILL.md files directly. Keep their instructions authoritative
instead of copying them here.

Apply these skills to the acceptance decisions in this Spec. Where the
project has `docs/agents/domain.md`, it names the glossary and the
architecture-decision locations; it overrides the skills' default paths.

## 1. Destination: name the outcome, find the tracker and choose the ticket

Name the destination before discussing criteria, as wayfinder does. Use the
outcome and target already supplied by the user. Ask only for missing outcome
details or a missing target, recommending the outcome above.

For tracker discovery, read `setup-matt-pocock-skills`'s **Explore** and
**Section A: Issue tracker** instructions. Start with the repository's
`AGENTS.md` / `CLAUDE.md` pointers and the setup output,
`docs/agents/issue-tracker.md`. That saved configuration determines the
tracker, project/team, tools and read/write boundaries. A GitHub remote alone
does not override a configured Linear tracker.

If configuration is missing, follow setup's discovery instructions rather than
guessing a tracker. If it still cannot be established, explain what is missing
and ask the user to run `/setup-matt-pocock-skills` or provide the tracker
workflow. Reading setup's instructions does not run setup or rewrite its config.
Drafting from supplied requirements can continue while the tracker is unresolved.

Resolve the destination in that tracker:

- If the user names a destination ticket, use that exact ticket. Fetch its body
  and comments, and state its title and link as the output destination.
- If only a source ticket is provided, keep it as input. Do not redirect output
  to it or its parent automatically.
- If no destination is designated, find relevant candidates from the available
  context using the configured tracker, then ask which ticket's Spec should
  receive the Gherkin. Present candidates by title and link when available;
  wait for the choice before publishing. Do not create a ticket as a fallback.
- Respect read-only boundaries. If the chosen ticket cannot be written, explain
  the restriction and ask for a writable destination rather than switching it.

If the role of a supplied ticket is ambiguous, clarify source versus destination.
Read any source Spec and its comments for requirements, keeping its identity
separate from the destination. Missing tracker access or destination leaves the
result **unpublished**; use pasted requirements to continue preparing the draft.

Read the repository instructions and, where present, consult:

- `docs/agents/domain.md`: glossary location and relevant architecture decisions.
- `docs/test-tags.md`: tag vocabulary and required scenario coverage.
- `docs/testing/pr-evidence.md`: the evidence a UI test run must leave (plans, recordings, screenshots).

Find the project's format for acceptance-criterion IDs before step 2 assigns
any: AGENTS.md / CLAUDE.md, PR templates, existing specs and CI checks (a PR
gate that requires each `AC-N`, for example). Record the format and where it
came from; use `AC1` only when none is found, and say so.

If these project facts are undocumented, discover them from existing issues,
tests and configuration. Ask only for information you cannot retrieve.

### Choose the route

Detect the kind of app from the repository before asking. Look for:

- **Web signals:** a `playwright.config.*`; `@playwright/test` in a
  `package.json`; a `package.json` with a web framework (Next.js, Vite, React,
  Angular, Vue, Svelte, Nuxt, Remix, Astro) and a `dev` or `start` script; a
  `.csproj` with `Sdk="Microsoft.NET.Sdk.Web"`; an end-to-end test folder such
  as `e2e/` or `tests/e2e/` holding `*.spec.ts` files. An Electron app tested
  with Playwright takes the web route.
- **Desktop signals:** a `clicktest.config`; a `.csproj` with
  `<OutputType>WinExe</OutputType>`, `<UseWindowsForms>true</UseWindowsForms>`
  or `<UseWPF>true</UseWPF>`; a UI test project such as `*.ClickTests` or one
  referencing FlaUI or WinAppDriver; a `click-test` skill installed in the
  project (such as `.agents/skills/click-test/` or `.claude/skills/click-test/`).

Then decide:

- The user already named the kind of app: use it.
- Signals of one kind only: use that route.
- Signals of both kinds: the repository holds more than one app. Ask which app
  the Spec is about, naming the apps found; recommend one when the Spec names
  pages and URLs or windows and dialogs.
- No signals: ask whether the Spec is about a web app or a Windows desktop app,
  recommending one from the Spec's wording.
- Neither route fits (a mobile app, a desktop app on another OS): say so.
  Steps 2 and 3 and the Gherkin save in step 5 still apply; report the
  environment and the handover request as not covered by this skill.

State the route in one line with its evidence, for example
`Route: desktop (clicktest.config; src/App/App.csproj is WinExe with UseWindowsForms)`.
Then read the route file.

### Inspect the test setup

Inspect what the route file's **Inspect** section lists, plus existing Gherkin,
tags and any CI scenario parser. Record actual paths and formats.
If criteria and scenarios already pass the checks below, preserve them and
complete only the requested destination write and missing environment or handover
information. Reading a complete source Spec does not mean the output has been saved.

## 2. Criteria: resolve decisions in rounds

Expected results come from the Spec and explicit user decisions. Observing the
app helps locate screens and controls; it does not establish correct behaviour.

Summarize the story in one sentence. Keep existing criterion IDs; assign IDs
in the format found in step 1 (`AC1`, `AC2`, etc. when none was found) only
where IDs are missing, without collisions or renumbering.
For each criterion, report OK or a concrete gap:

- Is its outcome observable and verifiable, in the app's UI or at another test level?
- Are relevant values, limits, roles and conditions explicit?
- Is it free of unmeasurable words such as "correctly" or "fast"?

Review error handling and forbidden side effects across the criteria as a set.
Mark checks that do not apply as not applicable. Account for every criterion:
UI scenario, named lower-level test obligation, or unresolved question.

A **red card** is an unresolved product decision that affects expected behaviour,
scope or domain meaning. Use `grill-with-docs` for the questioning rounds and
`grilling` for the frontier, question format and confirmation of shared
understanding. Keep question IDs stable so scenarios can refer to them. Skip
rounds when no decisions remain.

Use `domain-modeling` to resolve terminology, record agreed terms in the
project's glossary and handle architecture decisions. Follow its linked formats
and the repository's domain-doc conventions.

A parked question remains open. Mark dependent scenarios "Waiting for: Q1" and
exclude them from the approved Gherkin. The Spec remains blocked if this leaves
an in-scope criterion unresolved; parking a question does not remove a requirement.

## 3. Scenarios: make the criteria executable

**Gherkin** describes examples using Given, When and Then. Preserve valid
existing scenarios and their IDs. Add examples only for uncovered behaviour.

Cover the normal journey, relevant errors, forbidden changes and nearby
regressions. Consider boundaries, duplicates, simultaneous actions, dates,
time zones, permissions and backend failures where the requirements make them
relevant. Follow the project's minimum coverage rules. Missing expected
behaviour becomes a red card, not an invented requirement.

Each UI scenario must:

- Describe one behaviour with concrete data and an outcome visible in the UI.
- Use domain actions and outcomes; locators belong in the tests.
- Stand alone with a defined starting state and isolated mutable data. Its
  Givens must be reachable from the start state the route file describes.
- Keep its stable ID and full name. Use `AS-1`, `AS-2`, etc. for new IDs unless
  the project defines another format; never reuse a retired ID.
- Include a `# Covers: AC1` comment using the actual criterion IDs.
- Carry the destination Spec's tag, an existing area tag and exactly one type tag.
  If no destination has been chosen, leave its tag unresolved in the draft.

Reuse documented tags. Without a documented taxonomy, use `@happy`, `@edge`,
`@error`, `@negative` and `@regression` as the type tags. Apply `@smoke`
only to agreed critical journeys and `@wip` only under the project's unfinished-
work convention. Check how the runner selects these tags.

Example of one scenario, not a complete coverage set:

```gherkin
Feature: Waitlist promotion

  # Covers: AC1
  @SPEC-142 @booking @happy
  Scenario: AS-1 The first waitlisted member receives the available place
    Given Erik is first on the waitlist for Spin 18:00
    When a place in Spin 18:00 becomes available
    Then Erik has a confirmed booking for Spin 18:00
```

Keep unanswered scenarios and unapproved extras outside the Gherkin. List
unit-level rules separately with their criterion IDs so they remain accounted
for. Show coverage per criterion, then the full proposed Gherkin. Ask only about
remaining decisions, including proposed changes to existing scenario expectations.

Validate the draft against the project's parser or documented format: accepted
language and syntax, unique IDs/names, criterion references, type tags and required
coverage. Reuse an existing read-only parser where available. Do not add a new
test framework or change CI as part of preparing scenarios.

## 4. Environment: establish readiness for the test writer

Report each item in the route file's **Environment** section as verified,
missing or unverified, with its evidence.

Check what is available within the authorized environment. Before starting
the app for a live check, find out what starting it loads and does: env files
with real credentials, scheduled jobs, and outbound side effects such as
orders, payments, emails or writes to shared systems. If starting it could
touch real accounts or outside systems and no isolated configuration exists
(fakes, test credentials, a sandbox), do not start it: report the App item as
unverified with that reason, and list an isolated start as a prerequisite for
UI tests.

Missing screens, windows, fixtures or infrastructure become explicit
implementation tasks; preparing the Spec does not require building them. After
any live check of the app, follow the route file's **After a live check**.

## 5. Save the agreed result and hand over

Save the agreed Gherkin in the Spec content of the designated destination
ticket's description, under its existing scenarios heading or `## Scenarios`.
Use the chosen ticket even when the source is another ticket or a parent Spec.
The local brief is a copy; it does not replace this save.

Preserve unrelated issue text. Show a concrete combined change for the clarified
criteria and the Gherkin block on that destination.
Apply changes within the user's authorization; when publication still needs
approval, obtain it once for this change. Prior approval remains valid. If the
user declines, finish in draft-only mode (see the top of this file).

Append agreed clarifications without silently rewriting the original requirements.
Add one Gherkin block or replace only the approved existing block, preserving IDs.
For existing implementation tickets, propose mappings only for supported scenarios:
`Covers: AS-1, AS-3`, or `Covers: none` when none apply. Several tickets may
contribute to one scenario; passing acceptance evidence establishes that it works.
Keep these mappings in the brief unless the user also requests edits to those
tickets. Issue edits are confined to the selected destination unless the user
also includes other tickets.
When implementation tickets do not exist yet, leave mapping for ticket planning.
Do not create those tickets here. Report an unmapped scenario for that planning
step rather than inventing a ticket or expanding an existing ticket's scope.

Refetch the destination before writing if it may have changed. Reconcile concurrent
edits before applying the approved change. After saving, read that same ticket back
and verify its ID and Gherkin. On an ambiguous write result, read before retrying
so sections are not duplicated. Post comments only when the user authorized a comment.

If the CI contract expects Gherkin on another issue, report that mismatch as an
evidence blocker. Keep the user's chosen destination; do not silently reroute the
save or change the pipeline.

Save or refresh `specs/<destination-id>-brief.md`, following repository layout.
Without a destination ID, use a descriptive filename and mark it unpublished.
The brief contains:

1. Expected outcome, destination ticket title/link/ID, source references,
   publication state and readiness.
2. Story, criteria with their original IDs, and agreed decisions/terms.
3. Gherkin copied exactly from the Spec saved on the destination ticket;
   label unsaved text as a draft.
4. Coverage mapping, lower-level test obligations, exclusions and open red cards.
5. Environment evidence, the start state the tests use and blockers for the
   test writer.
6. The discovered CI contract: required tags, how a test is matched to its
   scenario, and the evidence the route file's **CI contract** lists. Include
   relevant paths and helper names when the project uses them. If there is no
   evidence pipeline, say so instead of promising evidence.

An unchanged rerun should produce no duplicate sections or unnecessary rewrites.
Use the brief as a snapshot for the test writer; the Spec on the destination ticket
holds the agreed scenarios. Refresh the snapshot when that Spec changes.

Supply the route file's **Handover request**, with actual paths, names and
the CI contract filled in. If the destination Spec, the running feature or its
start state is missing, label the request for later and state the blocker
instead of inserting a guessed path.

Classify the result:

- **Blocked:** an in-scope product decision or required coverage remains unresolved.
- **Ready for implementation:** criteria are verifiable, required coverage is
  present, and every criterion has a test obligation. Test-writer prerequisites may
  still be missing. Report draft/publication status separately.
- **Ready for UI tests:** the approved Spec is saved on the chosen ticket and
  ready for implementation, and every prerequisite in the route file's
  **Ready for UI tests** is verified.

End with the outcome, destination title/link and verified save state, readiness,
the next human-triggered step, and open questions. When implementation tickets
are missing, name the
project's ticket-planning step (for example `/to-tickets <destination-id>`);
otherwise name implementation or the test writer as readiness allows. Stop
there. Whatever the test writer produces needs review; repairs must preserve
agreed expectations.
