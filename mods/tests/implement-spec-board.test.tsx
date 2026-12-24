import { expect, test } from 'claude-code/testing'

let FILES: Record<string, string> = {
  '/w/docs/feat/spec.md': '# Feat: spec\n\n**Status:** ready-for-agent\n',
  '/w/.scratch/feat/STATE.md': '| Ticket | State |\n|---|---|\n| 02 | implementer running (worktree wt/02) | |\n',
  '/w/.scratch/feat/issues/01-a.md': '# 01: First\n\n**Blocked by:** None\n\n**Status:** resolved\n',
  '/w/.scratch/feat/issues/02-b.md': '# 02: Second\n\n**Blocked by:** 01\n\n**Status:** ready-for-agent\n',
  '/w/.scratch/feat/issues/03-c.md': '# 03: Third\n\n**Blocked by:** 01\n\n**Status:** ready-for-agent\n',
  '/w/.scratch/feat/issues/04-d.md': '# 04: Fourth\n\n**Blocked by:** 02 (Second), 03\n\n**Status:** ready-for-agent\n',
}

function listing(dir: string) {
  const names = new Map<string, 'file' | 'dir'>()
  for (const path of Object.keys(FILES)) {
    if (!path.startsWith(dir + '/')) continue
    const rest = path.slice(dir.length + 1).split('/')
    names.set(rest[0] ?? '', rest.length > 1 ? 'dir' : 'file')
  }
  if (names.size === 0) throw new Error('ENOENT')
  return [...names].map(([name, kind]) => ({ name, kind, size: 1, mtimeMs: 1, isLink: false }))
}

test('the board shows status, frontier and levels', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.list', (_, e) => ({ value: listing((e as { path: string }).path) }))
  on('fs.read', (_, e) => {
    const text = FILES[(e as { path: string }).path]
    if (text === undefined) throw new Error('ENOENT')
    return { value: text }
  })

  await $.session.start({ cwd: '/w', surface: 'terminal', isInteractive: true })

  const ui = await $.ui.mount({
    plugin: 'phassle',
    component: 'Pane',
    requestId: 'implement-spec-board',
    surface: 'terminal',
    props: {
      title: 'Implement-spec board',
      isFocused: false,
      bodyColumns: 60,
      placement: 'dock',
      scroll: { offset: 0, bodyRows: 40 },
      view: {},
    },
  })

  expect((await ui.find({ type: 'Text', text: /^Feat: spec$/ }))?.text).toBe('Feat: spec')
  expect((await ui.find({ type: 'Text', text: /^Building now/ }))?.text).toBe('Building now (1)')
  expect((await ui.find({ type: 'Text', text: /^◐ 02 Second/ }))?.text).toContain('implementer running')
  expect((await ui.find({ type: 'Text', text: /^Ready to start/ }))?.text).toBe('Ready to start (1)')
  expect((await ui.find({ type: 'Text', text: /^○ 03/ }))?.text).toContain('Third')
  expect((await ui.find({ type: 'Text', text: /^· 04/ }))?.text).toContain('waits for 02, 03')
  expect((await ui.find({ type: 'Text', text: /^✓ 01/ }))?.text).toBe('✓ 01 First')
  await ui.unmount()
})

const PANE_PROPS = {
  plugin: 'phassle',
  component: 'Pane',
  requestId: 'implement-spec-board',
  surface: 'terminal',
  props: {
    title: 'Implement-spec board',
    isFocused: false,
    bodyColumns: 70,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

test('live triage states win, "not started" waits on dependencies, spec found in .scratch', async ($, on) => {
  FILES = {
    '/w/.scratch/feat/spec.md': '# Feat in scratch\n\n**Status:** ready-for-agent\n',
    '/w/.scratch/feat/STATE.md':
      '| Ticket | State |\n|---|---|\n| 02 | ready-for-human (needs a key) | |\n| 03 | not started | |\n| 04 | needs-info | |\n',
    '/w/.scratch/feat/issues/01-a.md': '# 01: First\n\n**Blocked by:** None\n\n**Status:** ready-for-agent\n',
    '/w/.scratch/feat/issues/02-b.md': '# 02: Second\n\n**Blocked by:** None\n\n**Status:** ready-for-agent\n',
    '/w/.scratch/feat/issues/03-c.md': '# 03: Third\n\n**Blocked by:** 01\n\n**Status:** ready-for-agent\n',
    '/w/.scratch/feat/issues/04-d.md': '# 04: Fourth\n\n**Blocked by:** None\n\n**Status:** ready-for-agent\n',
  }
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.list', (_, e) => ({ value: listing((e as { path: string }).path) }))
  on('fs.read', (_, e) => {
    const text = FILES[(e as { path: string }).path]
    if (text === undefined) throw new Error('ENOENT')
    return { value: text }
  })
  await $.session.start({ cwd: '/w', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount(PANE_PROPS)

  expect((await ui.find({ type: 'Text', text: /^Feat in scratch$/ }))?.text).toBe('Feat in scratch')
  expect((await ui.find({ type: 'Text', text: /^◆ 02/ }))?.text).toContain('ready-for-human')
  expect((await ui.find({ type: 'Text', text: /^· 03/ }))?.text).toContain('waits for 01')
  expect((await ui.find({ type: 'Text', text: /^\? 04/ }))?.text).toContain('needs-info')
  expect(await ui.find({ type: 'Text', text: /^Building now/ })).toBeFalsy()
  await ui.unmount()
})

test('the empty board still has the refresh button', async ($, on) => {
  FILES = {}
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.list', () => {
    throw new Error('ENOENT')
  })
  on('fs.read', () => {
    throw new Error('ENOENT')
  })
  await $.session.start({ cwd: '/w', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount(PANE_PROPS)
  expect((await ui.find({ type: 'Text', text: /No tickets found/ }))?.text).toBe('No tickets found.')
  expect(await ui.find({ type: 'Button', key: 'refresh' })).toBeTruthy()
  await ui.unmount()
})

const issue = (number: number, title: string, more: Record<string, unknown> = {}) => ({
  number,
  title,
  state: 'OPEN',
  stateReason: null,
  body: '',
  labels: { nodes: [{ name: 'ready-for-agent' }, { name: 'ticket' }] },
  blockedBy: { nodes: [] },
  closedByPullRequestsReferences: { nodes: [] },
  ...more,
})
const by = (...deps: [number, string][]) => ({ nodes: deps.map(([number, state]) => ({ number, state })) })
const pull = (number: number, rollup: string) => ({
  nodes: [{ number, state: 'OPEN', isDraft: false, statusCheckRollup: { state: rollup } }],
})
const ran = (stdout: string, exitCode = 0, stderr = '') => ({
  value: { exitCode, stdout, stderr, isStdoutTruncated: false, isStderrTruncated: false },
})

test('the configured GitHub tracker gives sub-issues, pull requests and branches', async ($, on) => {
  FILES = {
    '/w/docs/agents/issue-tracker.md': '# Issue tracker: GitHub\n\nUse the `gh` CLI.\n',
    '/w/.scratch/old/issues/01-a.md': '# 01: A leftover local ticket\n\n**Status:** ready-for-agent\n',
  }
  const calls: string[] = []
  let isDown = false
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.list', (_, e) => ({ value: listing((e as { path: string }).path) }))
  on('fs.read', (_, e) => {
    const text = FILES[(e as { path: string }).path]
    if (text === undefined) throw new Error('ENOENT')
    return { value: text }
  })
  on('process.run', (_, e) => {
    const args = e.argv.join(' ')
    if (e.argv[0] === 'git') return ran('main\n12-second\norigin/11-first\n')
    calls.push(args)
    if (isDown) return ran('', 1, 'error connecting to api.github.com\n')
    if (args.includes('subIssuesSummary'))
      return ran(
        JSON.stringify({
          data: {
            repository: {
              issues: {
                nodes: [
                  { number: 40, subIssuesSummary: { total: 2 } },
                  { number: 12, subIssuesSummary: { total: 0 } },
                  { number: 10, subIssuesSummary: { total: 7 } },
                ],
              },
            },
          },
        }),
      )
    return ran(
      JSON.stringify({
        data: {
          repository: {
            issue: {
              number: 10,
              title: 'Spec: a feature',
              state: 'OPEN',
              labels: { nodes: [] },
              subIssues: {
                nodes: [
                  issue(11, 'First', { state: 'CLOSED', stateReason: 'COMPLETED' }),
                  issue(12, 'Second', { blockedBy: by([11, 'CLOSED']) }),
                  issue(13, 'Third', {
                    blockedBy: by([11, 'CLOSED']),
                    closedByPullRequestsReferences: pull(21, 'PENDING'),
                  }),
                  issue(14, 'Fourth', { body: 'Blocked by: #11' }),
                  issue(15, 'Fifth', { blockedBy: by([12, 'OPEN'], [11, 'CLOSED'], [99, 'OPEN']) }),
                  issue(16, 'Sixth', { labels: { nodes: [{ name: 'ready-for-human' }] } }),
                  issue(17, 'Seventh', { state: 'CLOSED', stateReason: 'NOT_PLANNED' }),
                ],
              },
            },
          },
        },
      }),
    )
  })

  await $.session.start({ cwd: '/w', surface: 'terminal', isInteractive: true })
  expect(calls.length).toBe(0) // GitHub is not asked before the board is used

  await $.command.run({
    command: 'phassle:implement-spec-board',
    args: 'GitHub issue #10 and all its children',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 120 },
  })
  expect(calls[1]).toContain('number=10')
  const ui = await $.ui.mount(PANE_PROPS)
  const text = async (pattern: RegExp) => (await ui.find({ type: 'Text', text: pattern }))?.text
  expect(await text(/^Spec: a feature$/)).toBe('Spec: a feature')
  expect(await text(/^✓ 11/)).toBe('✓ 11 First')
  expect(await text(/^◐ 12 Second/)).toContain('branch 12-second')
  expect(await text(/^◐ 13 Third/)).toContain('PR #21, checks running')
  expect(await text(/^○ 14/)).toContain('Fourth')
  expect(await text(/^· 15/)).toContain('waits for 12, 99')
  expect(await text(/^◆ 16/)).toContain('ready-for-human')
  expect(await text(/^– 17/)).toContain('Seventh')
  expect(await ui.find({ type: 'Button', key: 'feature-#40' })).toBeTruthy()
  expect(await text(/leftover/)).toBeFalsy()

  isDown = true
  await ui.press({ key: 'refresh' })
  expect(await text(/error connecting/)).toBe('error connecting to api.github.com')
  expect(await text(/^◐ 12 Second/)).toContain('branch 12-second')
  await ui.unmount()
})

test('a tracker the board cannot read is named, not replaced by local files', async ($, on) => {
  FILES = {
    '/w/docs/agents/issue-tracker.md': '# Issue tracker: GitLab\n',
    '/w/.scratch/old/issues/01-a.md': '# 01: A leftover local ticket\n\n**Status:** ready-for-agent\n',
  }
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.list', (_, e) => ({ value: listing((e as { path: string }).path) }))
  on('fs.read', (_, e) => {
    const text = FILES[(e as { path: string }).path]
    if (text === undefined) throw new Error('ENOENT')
    return { value: text }
  })
  await $.session.start({ cwd: '/w', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount(PANE_PROPS)
  expect((await ui.find({ type: 'Text', text: /not supported/ }))?.text).toBe(
    'Issue tracker "GitLab" is not supported yet.',
  )
  expect(await ui.find({ type: 'Text', text: /leftover/ })).toBeFalsy()
  await ui.unmount()
})
