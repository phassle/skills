# Desktop route

For a Windows desktop app (`.exe`: WinForms, WPF or similar) whose UI tests
drive the real app through UI Automation. The test writer writes one test per
scenario. If the project has a `click-test` skill, or another skill or doc on
writing its desktop UI tests, that is the test writer's guide; otherwise the
handover addresses whoever writes them, and the brief carries the conventions
below. Each section below is named from a step in [SKILL.md](../SKILL.md).

## Inspect

Step 1. Find what a desktop UI test needs, from the project's own files first:

- **Run tooling:** a config file naming the app and its tests (such as
  `clicktest.config`: the solution, the UI test project, the test filter, the
  built exe and its default launch arguments), a run command and a readiness
  check (such as `./clicktest run` and `./clicktest check`), and the doc that
  describes them.
- **App:** the app's project (a `.csproj` with `<OutputType>WinExe</OutputType>`,
  `UseWindowsForms` or `UseWPF`), how it is built, and where the exe lands.
- **Start state:** the app's launch arguments and what they control, typically
  a data file (database or fixture) and a fixed date in place of the system clock.
- **UI test project:** its path, framework and UI Automation library (for
  example NUnit or xUnit with FlaUI, or WinAppDriver), its base class, page
  objects or equivalent, and where it writes evidence.
- **AutomationId convention:** documented naming rules (an ADR, a doc, or a
  unit test that enforces them). In WinForms a control's `AutomationId` is its
  `Name`; in WPF it is `AutomationProperties.AutomationId`.
- **Test-writing guide:** a `click-test` skill or equivalent, in the project or
  the host's skill catalog.

A desktop app usually has no seed test: the launch arguments plus a fixture
copied per test establish the start state.

## Environment

Step 4. Report each item as verified, missing or unverified, with its evidence:

- **App:** how it is built (solution or project, build command), where the exe
  lands, and whether the feature's windows and controls exist yet. An exe that
  builds does not prove the feature runs. Start it for a live check only after
  SKILL.md step 4's safety check; otherwise report it as unverified with the
  reason.
- **Start state:** the launch arguments that put the app in each scenario's
  Given, such as a data file and a fixed date; each scenario's Givens must be
  reachable from them plus UI actions. Record the exact arguments the tests use.
- **Data:** a fixture file (database, seed data) and how each test gets its own
  copy, so no test changes the checked-in file; any other state the app writes
  between runs (user settings, `%APPDATA%`, registry) and how tests isolate it.
- **Accounts:** usually not applicable. Note any app sign-in or Windows identity
  the app depends on.
- **Outside services:** existing fakes or local stand-ins for services the team
  does not own.
- **Readiness:** whether the machine that runs the tests can run them at all.
  Run the project's readiness check if it has one (such as `./clicktest check`),
  read-only, against that machine (local or a remote target), and record its
  result. Without one, record the facts it would
  check: Windows, a logged-in and unlocked desktop session (UI tests cannot run
  in a service or SSH session without a desktop), screen resolution and scaling,
  and whether another run may be using the same desktop.
- **Desktop session constraints:** one mouse and one keyboard focus per desktop,
  so tests on one machine run one at a time; a remote target needs its desktop
  session kept alive. Note how the project handles this (a lock or queue, auto-logon).
- **AutomationIds:** the convention, and whether the controls the scenarios need
  have one yet. A missing `AutomationId` becomes an implementation task in the
  app's source.

## After a live check

If you started the app or explored it (for example with `./clicktest explore`),
stop what you started and remove the copies it made. Read the app's own log or
console output if it writes one and report unexpected errors.

## CI contract

Step 5, brief item 6. How a test is matched to its scenario (a test name that
starts with the scenario ID, a category or trait carrying the Spec tag), the
per-test evidence (a screenshot of the app window for every test, a UI
Automation tree dump when one fails), where the evidence is written, and the
exit codes of the run command. Brief item 5 names the launch arguments and the
fixture the tests use.

## Handover request

Step 5. Fill in actual paths, names and the CI contract. Where the project
lacks a convention the request names (a test-writing guide, a readiness check,
page objects), drop that clause or point to the brief's section on it, and
keep the rest:

```text
Write the desktop UI tests for <destination-id> from <brief-path>, following
<click-test skill or test-writing doc>.
Recheck the Spec on <destination-ticket-url> and refresh the brief if its
scenarios changed. Other source tickets are supporting context.
Write one test per approved UI scenario in <ui-test-project>. Start its name
with the scenario ID (<naming rule, e.g. AS_1_...>) and carry the Spec tag as
<category or trait>, so CI can match test to scenario.
Mark the scenario's Given, When and Then in the test body and keep every
expectation exactly as written.
Start the app as the brief says: <exe or build>, <launch arguments>, each
test on its own copy of <fixture>.
Explore the running app before writing: find each control by its AutomationId
(a grid row by its content inside a grid found by AutomationId). Add a missing
AutomationId to the app's source following <AutomationId convention>.
Keep AutomationIds and UI Automation calls in <page objects or equivalent>;
the test body calls them in the user's terms.
Leave evidence for every test in <evidence-path>: a screenshot of the app
window, pass or fail, and a UI Automation tree dump when it fails.
Check the machine with <readiness check>, then run the tests with <run command>.
Keep tests independent and use the project's fakes or stand-ins.
List newly discovered requirement gaps separately for a product decision.
```

## Ready for UI tests

Step 5's classification. The app builds and shows the feature's windows, the
start state (launch arguments and fixture) works, and the machine that will
run the tests is ready: its readiness check passes or, without one, the facts
under **Readiness** above are verified. Missing AutomationIds do not
block: the test writer adds them in the app's source.
