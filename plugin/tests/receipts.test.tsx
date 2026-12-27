import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { Args, On, RenderPropsOf, SessionUsage, TurnCompleteResult, TurnUsage } from 'claude-code'
import type { UltraReceipt } from '../types/index'

const PANE: RenderPropsOf['Pane'] = { title: 'Ultra Mod', isFocused: true, bodyColumns: 100, placement: 'inline', scroll: { offset: 0, bodyRows: 20 }, view: {} }

// Every mod but receipts is off, so nothing else can gate these calls.
const OFF = { guard: false, secrets: false, tests: false, tidy: false, loops: false, notify: false, pins: false, hud: false, compact: false }

function world(on: On) {
  mock.clock(on)
  mock.store(on, { 'project:/work': { overrides: OFF } })
  const usage: SessionUsage = { startedAt: 0, context: { tokens: 100_000, window: 200_000, percent: 50 }, rateLimits: [], cost: { usd: 0.1 } }
  const stored: UltraReceipt[][] = []
  const results: { isError: true; text?: string }[] = []
  const base: TurnCompleteResult = { text: '' }
  on('session.root', () => ({ value: '/work' }))
  on('session.usage', () => ({ value: usage }))
  on('command.register', () => ({ value: { command: 'ultra' } }))
  on('turn.start', ($, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => base)
  on('state.set', { plugin: 'ultramod', key: 'receipts' }, ($, e, next) => { stored.push(e.value); return next(e) })
  on('tool.call', () => ({ result: 'ok', ...(results.shift() ?? {}) }))
  return { usage, stored, results, base }
}

const edit = (path: string) => ({ tool: 'Edit' as const, file_path: path, old_string: 'a', new_string: 'b' })
const bash = (command: string) => ({ tool: 'Bash' as const, command })
const read = (path: string) => ({ tool: 'Read' as const, file_path: path })
const start = ($: Engine, id: string) => $.turn.start({ turnId: id, text: '' })
const finish = ($: Engine, id: string, answer: string, extra: Partial<Args<'turn.complete'>> = {}) =>
  $.turn.complete({ turnId: id, answer, durationMs: 1_000, isAborted: false, reason: 'answer', ...extra } as Args<'turn.complete'>)

test('a turn counts files, commands, failures, duration and cost delta', async ($, on) => {
  const { usage, stored, results, base } = world(on)
  const engineUsage: TurnUsage = { model: 'claude-test', input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
  base.usage = engineUsage
  await start($, 't1')
  await $.tool.call(edit('/work/a.ts'))
  await $.tool.call({ tool: 'Write', file_path: '/work/b.ts', content: 'b' })
  results.push({ isError: true, text: 'npm ERR! exiting with code 1\nstack line' })
  await $.tool.call(bash('npm run build'))
  await $.tool.call(bash('npm test'))
  usage.cost!.usd = 0.52
  const result = await finish($, 't1', 'All tests pass.', { durationMs: 134_000 })
  expect(result.text).toBe('receipt · 2 files · 2 cmds (1 failed) · tests passed · build failed · 2m14s · +$0.42')
  expect(result.usage).toEqual(engineUsage)
  expect(stored).toHaveLength(1)
  const receipt = stored[0]?.[0]
  expect(receipt).toMatchObject({
    turnId: 't1',
    files: ['/work/a.ts', '/work/b.ts'],
    subagents: 0,
    durationMs: 134_000,
    unverified: [],
  })
  // 0.52 - 0.1 keeps its float noise; the stored delta is checked to the cent.
  expect(Math.round((receipt?.costUsd ?? 0) * 100) / 100).toBe(0.42)
  expect(receipt?.commands.map(run => [run.command, run.kind, run.passed, run.error ?? null])).toEqual([
    ['npm run build', 'build', false, 'npm ERR! exiting with code 1'],
    ['npm test', 'test', true, null],
  ])
})

test('receipts format positive and negative sub-cent cost deltas as <$0.01', async ($, on) => {
  const { usage } = world(on)
  await start($, 't-pos')
  await $.tool.call(edit('/work/a.ts'))
  usage.cost!.usd = 0.103
  const pos = await finish($, 't-pos', 'done')
  expect(pos.text).toContain('+<$0.01')

  await start($, 't-neg')
  await $.tool.call(edit('/work/b.ts'))
  usage.cost!.usd = 0.1
  const neg = await finish($, 't-neg', 'done')
  expect(neg.text).toContain('-<$0.01')
})

test('subagent turns and subagent tool calls stay out of the receipt', async ($, on) => {
  const { stored } = world(on)
  await start($, 't1')
  await $.tool.call({ tool: 'Agent', description: 'explore', prompt: 'look around' })
  await $.tool.call(edit('/work/child.ts'))
  // Named for agentId, which the declarations leave out of the call's type.
  const childEdit = { tool: 'Edit' as const, file_path: '/work/child.ts', old_string: 'a', new_string: 'b', agentId: 'child' }
  await $.tool.call(childEdit)
  await $.tool.call(bash('git status'))
  await finish($, 'child', 'done', { agentId: 'child' })
  const result = await finish($, 't1', 'done')
  expect(result.text).toBe('receipt · 1 file · 1 cmd · 1s')
  expect(stored).toHaveLength(1)
  expect(stored[0]?.[0]).toMatchObject({ files: ['/work/child.ts'], subagents: 1 })
  expect(stored[0]?.[0]?.commands).toHaveLength(1)
})

test('a subagent turn.start leaves the parent receipt intact', async ($, on) => {
  const { stored } = world(on)
  await start($, 't1')
  await $.tool.call(edit('/work/a.ts'))
  const childStart = { turnId: 'child', text: 'child task', agentId: 'child' }
  await $.turn.start(childStart)
  await finish($, 'child', 'sub done', { agentId: 'child' })
  await $.tool.call(bash('npm test'))
  const result = await finish($, 't1', 'All tests pass.')
  expect(result.text).toBe('receipt · 1 file · 1 cmd · tests passed · 1s')
  expect(stored).toHaveLength(1)
})

// Even a subagent turn.complete that carries the parent's own turn id must
// leave the parent's collection in place.
test('a subagent turn.complete never takes the parent receipt', async ($, on) => {
  const { stored } = world(on)
  await start($, 't1')
  await $.tool.call(edit('/work/a.ts'))
  await finish($, 't1', 'sub done', { agentId: 'child' })
  await finish($, 'other', 'sub done', { agentId: 'child' })
  await $.tool.call(bash('npm test'))
  const result = await finish($, 't1', 'All tests pass.')
  expect(result.text).toBe('receipt · 1 file · 1 cmd · tests passed · 1s')
  expect(stored).toHaveLength(1)
})

test('an aborted turn keeps no receipt', async ($, on) => {
  const { stored } = world(on)
  await start($, 't1')
  await $.tool.call(edit('/work/a.ts'))
  const result = await finish($, 't1', '', { isAborted: true, reason: 'aborted' })
  expect(result.text).toBe('')
  expect(stored).toEqual([])
})

test('the engine usage survives a receipt that prints its own text', async ($, on) => {
  const { base } = world(on)
  await start($, 't1')
  await $.tool.call(read('/work/a.ts'))
  base.text = 'engine text'
  const result = await finish($, 't1', 'done')
  expect(result.text).toBe('engine text\nreceipt · 1s')
})

test('mode tools only shows a receipt when the turn used a tool', async ($, on) => {
  const { stored } = world(on)
  await start($, 't1')
  expect((await finish($, 't1', 'done')).text).toBe('')
  await start($, 't2')
  await $.tool.call(read('/work/a.ts'))
  expect((await finish($, 't2', 'done')).text).toBe('receipt · 1s')
  expect(stored).toHaveLength(2)
})

test('mode always shows a receipt even without tools', { options: { set: 'strict' } }, async ($, on) => {
  world(on)
  await start($, 't1')
  expect((await finish($, 't1', 'done')).text).toBe('receipt · 1s')
})

test('mode issues shows only turns with a failure or an unverified claim', { options: { set: 'flow' } }, async ($, on) => {
  const { results } = world(on)
  await start($, 't1')
  await $.tool.call(read('/work/a.ts'))
  expect((await finish($, 't1', 'done')).text).toBe('')
  await start($, 't2')
  results.push({ isError: true, text: 'boom' })
  await $.tool.call(bash('git status'))
  expect((await finish($, 't2', 'done')).text).toBe('receipt · 1 cmd (1 failed) · 1s')
  await start($, 't3')
  await $.tool.call(read('/work/a.ts'))
  expect((await finish($, 't3', 'All tests pass.')).text).toBe('receipt · 1s · unverified: says tests pass, no passing test run after the last edit')
})

test('mode off stores nothing and prints nothing', { options: { set: 'quiet' } }, async ($, on) => {
  const { stored } = world(on)
  await start($, 't1')
  await $.tool.call(edit('/work/a.ts'))
  expect((await finish($, 't1', 'All tests pass.')).text).toBe('')
  expect(stored).toEqual([])
})

test('each claimed kind without a fresh passing run is flagged', async ($, on) => {
  world(on)
  const cases: [string, string][] = [
    ['All tests pass.', 'unverified: says tests pass, no passing test run after the last edit'],
    ['The build succeeds.', 'unverified: says build passes, no passing build run after the last edit'],
    ['Type check passes.', 'unverified: says type check passes, no passing typecheck run after the last edit'],
    ['Lint passes.', 'unverified: says lint passes, no passing lint run after the last edit'],
  ]
  for (const [answer, issue] of cases) {
    await start($, 'claim')
    await $.tool.call(read('/work/a.ts'))
    expect((await finish($, 'claim', answer)).text).toBe(`receipt · 1s · ${issue}`)
  }
})

test('freshness follows the last edit, in both directions', async ($, on) => {
  world(on)
  // A passing run that happened before the edit cannot vouch for it.
  await start($, 't1')
  await $.tool.call(bash('npm test'))
  await $.tool.call(edit('/work/a.ts'))
  expect((await finish($, 't1', 'All tests pass.')).text)
    .toBe('receipt · 1 file · 1 cmd · tests passed · 1s · unverified: says tests pass, no passing test run after the last edit')
  // A passing run after the edit clears the claim.
  await start($, 't2')
  await $.tool.call(edit('/work/b.ts'))
  await $.tool.call(bash('npm test'))
  expect((await finish($, 't2', 'All tests pass.')).text)
    .toBe('receipt · 1 file · 1 cmd · tests passed · 1s')
})

test('a failed run of the claimed kind is still a run, but never passes', async ($, on) => {
  const { results } = world(on)
  await start($, 't1')
  await $.tool.call(edit('/work/a.ts'))
  results.push({ isError: true, text: 'boom' })
  await $.tool.call(bash('npm test'))
  expect((await finish($, 't1', 'All tests pass.')).text)
    .toBe('receipt · 1 file · 1 cmd (1 failed) · tests failed · 1s · unverified: says tests pass, no passing test run after the last edit')
})

// The exit code of `npm test || true`, `npm test; echo done` and `npm test | tail`
// is the last command's, so a zero exit after them says nothing about the tests.
test('a call whose exit can hide a failed test is no passing evidence', async ($, on) => {
  const { stored } = world(on)
  for (const command of [
    'npm test || true',
    'npm test; echo done',
    'npm test 2>&1 | tail -20',
    'npm test && echo ok || echo bad',
    'npm test & wait',
    'bash -c "npm test || true"',
    'bash -c "npm test; echo done"',
    "sh -c 'npm test | tee log'",
  ]) {
    await start($, 'g11')
    await $.tool.call(edit('/work/a.ts'))
    await $.tool.call(bash(command))
    expect((await finish($, 'g11', 'All tests pass.')).text, command)
      .toBe('receipt · 1 file · 1 cmd · 1s · unverified: says tests pass, no passing test run after the last edit')
    expect(stored.at(-1)?.at(-1)?.commands.map(run => [run.command, run.kind, run.passed]), command).toEqual([[command, null, true]])
  }
})

test('a plain && chain still vouches for its tests', async ($, on) => {
  world(on)
  for (const command of ['cd app && npm test', 'npm test', 'bash -lc "npm test"']) {
    await start($, 'chain')
    await $.tool.call(edit('/work/a.ts'))
    await $.tool.call(bash(command))
    expect((await finish($, 'chain', 'All tests pass.')).text, command).toBe('receipt · 1 file · 1 cmd · tests passed · 1s')
  }
})

test('a passing chain verifies both claims while counting one command', async ($, on) => {
  const { stored } = world(on)
  for (const command of ['npm run build && npm test', 'npm run build && npm test 2>&1', 'bash -c "npm run build && npm test"']) {
    await start($, 'both')
    await $.tool.call(edit('/work/a.ts'))
    await $.tool.call(bash(command))
    expect((await finish($, 'both', 'Build passed. All tests pass.')).text, command)
      .toBe('receipt · 1 file · 1 cmd · tests passed · build passed · 1s')
    const receipt = stored.at(-1)?.at(-1)
    expect(receipt?.unverified).toEqual([])
    expect(receipt?.commands.map(run => [run.command, run.kind, run.kinds, run.passed]))
      .toEqual([[command, 'test', ['test', 'build'], true]])
  }
})

test('a masked or failed chain never verifies either claim', async ($, on) => {
  const { results, stored } = world(on)
  for (const join of [';', '||', '|', '&', '&&']) {
    await start($, 'masked')
    if (join === '&&') results.push({ isError: true })
    await $.tool.call(bash(`npm run build ${join} npm test`))
    await finish($, 'masked', 'Build passed. All tests pass.')
    const receipt = stored.at(-1)?.at(-1)
    expect(receipt?.unverified.length, join).toBe(2)
    expect(receipt?.text, join).not.toContain('build passed')
    expect(receipt?.text, join).not.toContain('tests passed')
  }
})

test('an edit invalidates every kind from a passing chain', async ($, on) => {
  const { stored } = world(on)
  await start($, 'edited')
  await $.tool.call(bash('npm run build && npm test'))
  await $.tool.call(edit('/work/a.ts'))
  await $.tool.call(bash('npm test'))
  await finish($, 'edited', 'Build passed. All tests pass.')
  expect(stored.at(-1)?.at(-1)?.unverified).toEqual(['says build passes, no passing build run after the last edit'])
})

test('a failed call keeps its kind however it is joined', async ($, on) => {
  const { results } = world(on)
  await start($, 't1')
  await $.tool.call(edit('/work/a.ts'))
  results.push({ isError: true, text: 'FAIL src/a.test.ts' })
  await $.tool.call(bash('npm test 2>&1 | tail -20'))
  expect((await finish($, 't1', 'All tests pass.')).text)
    .toBe('receipt · 1 file · 1 cmd (1 failed) · tests failed · 1s · unverified: says tests pass, no passing test run after the last edit')
})

for (const surface of ['terminal', 'desktop'] as const) {
  test(`${surface} pane shows the last five receipts`, { options: { set: 'strict' } }, async ($, on) => {
    world(on)
    for (let index = 1; index <= 6; index++) {
      await start($, `t${index}`)
      await $.turn.complete({ turnId: `t${index}`, answer: '', durationMs: index * 1_000, isAborted: false, reason: 'answer' })
    }
    const ui = await $.ui.mount({ plugin: 'ultramod', surface, component: 'Pane', requestId: 'ultramod', props: PANE })
    expect(await ui.findAll({ type: 'Text', text: /ago  receipt/ })).toHaveLength(5)
    for (let index = 2; index <= 6; index++) {
      expect(await ui.find({ type: 'Text', text: `receipt · ${index}s` })).toBeDefined()
    }
    expect(await ui.find({ type: 'Text', text: 'receipt · 1s' })).toBeUndefined()
    expect(await ui.find({ type: 'Text', text: 'Last receipts' })).toBeDefined()
    await ui.unmount()
  })
}

const receiptCmd = (args: string) => ({
  command: 'ultra',
  args,
  origin: { kind: 'composer' as const },
  presentation: { isFullscreen: false, columns: 100 },
})

test('/ultra receipts lists history newest first, inspects one entry, and dumps JSON', { options: { set: 'strict' } }, async ($, on) => {
  const { usage, results } = world(on)
  expect((await $.command.run(receiptCmd('receipts'))).text).toBe('No receipts recorded yet.')
  expect(JSON.parse((await $.command.run(receiptCmd('receipts json'))).text ?? '')).toEqual([])

  await start($, 'first')
  await $.tool.call(edit('/work/a.ts'))
  results.push({ isError: true, text: 'AssertionError: bad value\ntrace' })
  await $.tool.call(bash('npm test'))
  usage.cost!.usd = 0.25
  await finish($, 'first', 'All tests pass.', { durationMs: 65_000 })

  await start($, 'second')
  await $.tool.call(edit('/work/b.ts'))
  await finish($, 'second', 'Done.', { durationMs: 2_000 })

  const list = (await $.command.run(receiptCmd('receipts'))).text ?? ''
  expect(list).toMatch(/^Receipts, newest first:/m)
  expect(list).toMatch(/^1\s+.*receipt · 1 file · 2s/m)
  expect(list).toMatch(/^2\s+.*receipt · 1 file · 1 cmd \(1 failed\) · tests failed · 1m05s/m)

  const detail = (await $.command.run(receiptCmd('receipts 2'))).text ?? ''
  expect(detail).toContain('Duration: 1m05s')
  expect(detail).toContain('Cost: +$0.15')
  expect(detail).toContain('/work/a.ts')
  expect(detail).toContain('[failed] npm test: AssertionError: bad value')
  expect(detail).toContain('says tests pass, no passing test run after the last edit')

  expect((await $.command.run(receiptCmd('receipts 9'))).text).toBe('Choose a receipt number from /ultra receipts (1 to 2).')
  expect((await $.command.run(receiptCmd('receipts nope'))).text).toBe('Choose a receipt number from /ultra receipts (1 to 2).')

  const json = JSON.parse((await $.command.run(receiptCmd('receipts json'))).text ?? '')
  expect(json).toHaveLength(2)
  expect(json[0].turnId).toBe('second')
  expect(json[1].turnId).toBe('first')
  expect(json[1].files).toEqual(['/work/a.ts'])
  expect(json[1].commands[0].error).toBe('AssertionError: bad value')
})

test('a clear empties stored receipt history when compact is disabled by override', async ($, on) => {
  const { stored } = world(on)
  on('classic.SessionStart', () => ({}))
  await start($, 'before-clear')
  await $.tool.call(edit('/work/a.ts'))
  await finish($, 'before-clear', 'done')
  expect(stored.at(-1)).toHaveLength(1)

  await $.classic.SessionStart({ source: 'clear' })
  expect(stored.at(-1)).toEqual([])
  expect((await $.command.run(receiptCmd('receipts'))).text).toBe('No receipts recorded yet.')
})

test('a fork keeps stored receipt history when compact is disabled by override', async ($, on) => {
  const { stored } = world(on)
  on('classic.SessionStart', () => ({}))
  await start($, 'before-fork')
  await $.tool.call(edit('/work/a.ts'))
  await finish($, 'before-fork', 'done')
  const countBefore = stored.length

  await $.classic.SessionStart({ source: 'fork' })
  expect(stored).toHaveLength(countBefore)
  expect((await $.command.run(receiptCmd('receipts'))).text).toContain('receipt · 1 file')
})

test('a clear empties stored receipt history even when the active set disables compact and receipts', { options: { set: 'quiet' } }, async ($, on) => {
  mock.clock(on)
  mock.store(on, { 'project:/work': { set: 'quiet' } })
  const existing: UltraReceipt[] = [{
    turnId: 'stale', at: 0, text: 'receipt · stale', files: ['/work/stale.ts'],
    commands: [], subagents: 0, durationMs: 0, costUsd: null, unverified: [],
  }]
  const held = new Map<string, { value: unknown; version: number }>([['receipts', { value: existing, version: 1 }]])
  const writes: UltraReceipt[][] = []
  on('session.root', () => ({ value: '/work' }))
  on('command.register', () => ({ value: { command: 'ultra' } }))
  on('classic.SessionStart', () => ({}))
  on('state.get', { plugin: 'ultramod', key: 'receipts' }, () => ({ value: held.get('receipts') ?? { value: [], version: 0 } }))
  on('state.set', { plugin: 'ultramod', key: 'receipts' }, ($, e, next) => {
    writes.push(e.value)
    held.set('receipts', { value: e.value, version: (held.get('receipts')?.version ?? 0) + 1 })
    return next(e)
  })

  await $.classic.SessionStart({ source: 'clear' })
  expect(writes.at(-1)).toEqual([])
  expect(held.get('receipts')?.value).toEqual([])
})
