# phassle mods

phassle's Claude Code mods, in one plugin called `phassle`, so every command is `/phassle:<name>`.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install phassle --marketplace phassle/skills
```

Answer `y` to add the marketplace, then pick the user scope so the mods load in every project. From a shell: `claude plugin install phassle --marketplace phassle/skills`.

## Mods

### `/phassle:implement-spec-board [slug or #issue]`

A pane for Matt Pocock's `/implement-spec`: the spec, its tickets grouped as Building now, Ready to start, Not started: waiting, Needs a person, Needs triage and Done, and the dependency graph. It opens by itself when `/implement-spec` starts. It uses the issue tracker configured in `docs/agents/issue-tracker.md`:

- **GitHub**: `/phassle:implement-spec-board #28`, or the issue named in the `/implement-spec` prompt; otherwise the open issue with sub-issues that changed last. Needs `gh`, logged in. Tickets are its sub-issues, with their triage labels and "blocked by" links. A ticket is being built when it has an open pull request that closes it (shown with its checks) or a branch named `<number>-<slug>`. GitHub is asked only once the board has been opened in the session.
- **Local Markdown**, also without a configuration: `docs/<slug>/spec.md` (or `.scratch/<slug>/spec.md`, the tracker's default), `.scratch/<slug>/issues/NN-*.md` (`**Status:**`, `**Blocked by:**`) and any `.scratch/<slug>/*.md` progress table (`| NN | state | … |`).

The refresh button counts down from 180 s; press it, or `r`, to reload now.

![implement-spec-board pane beside the chat](../docs/phassle-implement-spec-board.svg)

### `/phassle:files`

A pane with the working directory's files and folders, git change marks against the branch's fork point or uncommitted changes, and a preview of the selected file or its diff.

![files pane beside the chat](../docs/phassle-files.svg)

## Adding a mod

Each mod is one file in `hooks/` exporting `register`, called from `hooks/register.tsx`. Its state goes under `phassle` in `types/index.d.ts`. A slash command is a file in `commands/<name>.md` (that gives it the `phassle:` prefix) answered by a `command.run` hook on `{ command: 'phassle:<name>' }`.

Check with `claude plugin validate .`, `claude plugin test .` and, after `/reload-plugins`, in a session.
