// Receipts claim checking from SPEC 4.2: which commands count as test, build,
// typecheck or lint runs, and which English phrases claim they pass.
// Plain TypeScript, no imports.
import { splitCommand, commandTokens, baseName, tokens, shellInvocation } from './shell'

export type CommandKind = 'test' | 'build' | 'typecheck' | 'lint'

const RANK: Record<CommandKind, number> = { test: 4, typecheck: 3, build: 2, lint: 1 }

const NPM_FAMILY = ['npm', 'pnpm', 'yarn', 'bun']

const DIRECT_TOOLS: Record<string, CommandKind> = {
  vitest: 'test',
  jest: 'test',
  pytest: 'test',
  'py.test': 'test',
  rspec: 'test',
  phpunit: 'test',
  gotestsum: 'test',
  eslint: 'lint',
  ruff: 'lint',
  'golangci-lint': 'lint',
  tsc: 'typecheck',
  'tsc-watch': 'typecheck',
}

// Classify an npm-family run script name.
function npmFamilyKind(sub: string | undefined): CommandKind | null {
  if (sub === undefined) return null
  if (sub === 'test' || /^test[-:_]/.test(sub)) return 'test'
  if (sub === 'build' || /^build[-:_]/.test(sub)) return 'build'
  if (sub === 'lint' || /^lint[-:_]/.test(sub)) return 'lint'
  if (sub === 'typecheck' || sub === 'type-check' || /^typecheck[-:_]/.test(sub)) return 'typecheck'
  return null
}

// uv options that consume the next word, so `uv run --project app pytest` does
// not read `app` as the command.
const UV_VALUE_OPTIONS = ['--project', '--directory']

// The tool word that matters after a wrapper (npx, python -m, uv run, and
// subcommand-based tools like go, cargo, make, mvn, gradlew, deno, dotnet),
// prefixed with the wrapper name.
function wrappedTool(words: string[]): string | undefined {
  const head = baseName(words[0] ?? '')
  const args = words.slice(1)
  const firstArg = args.find((a) => !a.startsWith('-'))
  switch (head) {
    case 'npx':
    case 'bunx':
      if (args[0] === 'dlx') return args[1]
      return firstArg
    case 'yarn':
    case 'bun':
      if (args[0] === 'dlx') return args[1]
      return firstArg
    case 'pnpm':
      if (args[0] === 'exec') {
        // Handle pnpm exec -- separator
        const dashDashIdx = args.indexOf('--')
        const searchArgs = dashDashIdx !== -1 ? args.slice(dashDashIdx + 1) : args.slice(1)
        return searchArgs.find((a) => !a.startsWith('-'))
      }
      if (args[0] === 'dlx') return args[1]
      return firstArg
    case 'uv': {
      // --project and --directory are global: uv takes them before or after run
      const positionals = args.filter((a, i) => !a.startsWith('-') && UV_VALUE_OPTIONS.indexOf(args[i - 1] ?? '') === -1)
      if (positionals[0] !== 'run') return undefined
      // uv -V run pytest only prints the version
      const globals = args.slice(0, args.indexOf('run'))
      if (globals.some((a) => a === '-h' || a === '-V' || a === '--version')) return undefined
      return positionals[1]
    }
    case 'pipenv':
    case 'poetry':
    case 'pdm':
    case 'hatch':
      if (args[0] === 'run') return args.find((a, i) => i > 0 && !a.startsWith('-'))
      return undefined
    case 'python':
    case 'python3':
    case 'py': {
      const m = args.indexOf('-m')
      if (m !== -1) return args[m + 1]
      return undefined
    }
    case 'node':
      if (args.indexOf('--test') !== -1) return 'node:--test'
      return undefined
    case 'make':
      return firstArg === undefined ? undefined : 'make:' + firstArg
    case 'go':
      return firstArg === undefined ? undefined : 'go:' + firstArg
    case 'cargo':
      return firstArg === undefined ? undefined : 'cargo:' + firstArg
    case 'gradlew':
    case 'gradle':
      return firstArg === undefined ? undefined : 'gradle:' + firstArg
    case 'mvn':
      for (const a of args) {
        if (a.startsWith('-')) continue
        return 'mvn:' + a
      }
      return undefined
    case 'deno': {
      if (firstArg !== 'task') return firstArg === undefined ? undefined : 'deno:' + firstArg
      const script = denoTaskName(args.slice(args.indexOf('task') + 1))
      return script === undefined ? undefined : 'deno-task:' + script
    }
    case 'dotnet':
      return firstArg === undefined ? undefined : 'dotnet:' + firstArg
    default:
      return undefined
  }
}

// Options of deno task that consume the next word, so `deno task --cwd web test`
// does not read `web` as the script name.
const DENO_TASK_VALUE_OPTIONS = [
  '--cwd', '--config', '-c', '--filter', '-f', '--jobs', '-j', '--concurrency', '--lock', '--log-level', '-L',
]

function denoTaskName(args: string[]): string | undefined {
  return args.find((a, i) => !a.startsWith('-') && DENO_TASK_VALUE_OPTIONS.indexOf(args[i - 1] ?? '') === -1)
}

// npx vitest@3: the version pin is not part of the tool's name. A leading @
// belongs to a scope (@scope/tool), so only a later one counts.
function unpinned(word: string): string {
  const at = word.lastIndexOf('@')
  return at > 0 && !word.includes('/', at) ? word.slice(0, at) : word
}

function classifyWord(word: string | undefined): CommandKind | null {
  if (word === undefined || word === '') return null
  const colon = word.indexOf(':')
  if (colon !== -1) {
    const t = word.slice(colon + 1)
    switch (word.slice(0, colon)) {
      case 'node':
        return t === '--test' ? 'test' : null
      case 'make':
        if (t === 'test' || t === 'check') return 'test'
        if (t === 'build') return 'build'
        if (t === 'lint') return 'lint'
        return null
      case 'go':
        if (t === 'test') return 'test'
        if (t === 'build') return 'build'
        if (t === 'vet') return 'lint'
        return null
      case 'cargo':
        if (t === 'test') return 'test'
        if (t === 'build') return 'build'
        if (t === 'clippy') return 'lint'
        return null
      case 'gradle':
        if (t === 'test' || t === 'check') return 'test'
        if (t === 'build') return 'build'
        return null
      case 'mvn':
        return t === 'test' ? 'test' : null
      case 'deno':
        if (t === 'test') return 'test'
        if (t === 'lint') return 'lint'
        return null
      case 'deno-task':
        if (t === 'test' || t === 'check') return 'test'
        if (t === 'build') return 'build'
        if (t === 'lint') return 'lint'
        return null
      case 'dotnet':
        if (t === 'test') return 'test'
        if (t === 'build') return 'build'
        return null
      default:
        return null
    }
  }
  return DIRECT_TOOLS[unpinned(word)] ?? null
}

// npm-family options that consume the next word, so `npm --prefix web test`
// does not read `web` as the script name.
const NPM_VALUE_OPTIONS = ['--prefix', '--dir', '-C', '--filter', '--workspace', '-w', '--cwd']

function npmPositionals(args: string[]): string[] {
  const positionals: string[] = []
  for (let i = 0; i < args.length; i++) {
    const arg = args[i] ?? ''
    if (arg === '--') {
      positionals.push(...args.slice(i + 1))
      break
    }
    if (arg.startsWith('-')) {
      if (NPM_VALUE_OPTIONS.indexOf(arg) !== -1) i++
      continue
    }
    positionals.push(arg)
  }
  return positionals
}

// Words that can stand before a command; a ! among them inverts its exit.
const LEADS = ['if', 'then', 'elif', 'else', 'do', 'while', 'until', '{', 'time', '!']

function classifySimple(simple: string): CommandKind | null {
  const words = commandTokens(simple)
  if (words.length === 0) return null
  // ! npm test exits 0 when the tests fail, so its exit says nothing either way.
  const raw = tokens(simple)
  for (let i = 0; i < raw.length && LEADS.indexOf(raw[i] ?? '') !== -1; i++) {
    if (raw[i] === '!') return null
  }
  // A command that only prints help is nothing.
  if (words.some((w) => w === '--help')) return null
  const head = baseName(words[0] ?? '')
  const args = words.slice(1)

  if (NPM_FAMILY.indexOf(head) !== -1) {
    const positionals = npmPositionals(args)
    const runIdx = positionals.findIndex((a) => a === 'run' || a === 'run-script')
    if (runIdx !== -1) {
      const k = npmFamilyKind(positionals[runIdx + 1])
      if (k !== null) return k
    }
    const execIdx = positionals.indexOf('exec')
    if (execIdx !== -1) {
      const k = classifyWord(positionals.find((a, i) => i > execIdx && !a.startsWith('-')))
      if (k !== null) return k
    }
    if (positionals[0] === 'test') return 'test'
    const k = npmFamilyKind(positionals[0])
    if (k !== null) return k
    // yarn vitest run, pnpm vitest: the tool itself is the argument
    return classifyWord(wrappedTool([head, ...positionals]))
  }

  const direct = DIRECT_TOOLS[head]
  if (direct !== undefined) return direct

  return classifyWord(wrappedTool(words))
}

export function commandKinds(cmd: string): CommandKind[] {
  const kinds = new Set<CommandKind>()
  for (const simple of splitCommand(cmd)) {
    const kind = classifySimple(simple)
    if (kind !== null) kinds.add(kind)
  }
  return [...kinds].sort((a, b) => RANK[b] - RANK[a])
}

/**
 * The strongest kind a command stands for (test > typecheck > build > lint),
 * or null. Covers npm/pnpm/yarn/bun run scripts, npx, vitest, jest, pytest
 * (python -m and uv run), go test, cargo test and clippy, gradlew/mvn test,
 * make test/check, rspec, phpunit, deno test, deno task test, dotnet test,
 * tsc, eslint and ruff. --help answers null.
 */
export function commandKind(cmd: string): CommandKind | null {
  return commandKinds(cmd)[0] ?? null
}

/**
 * Whether a zero exit of the whole line proves every command in it passed.
 * It does for a plain && chain. After a ;, |, || or & the last command alone
 * sets the exit code, so `npm test || true` and `npm test | tail` exit 0 when
 * the tests fail. Quoted text is skipped except when handed to a shell via
 * `-c` (e.g. `bash -c`, `sh -c`, `bash -lc`) or `eval`, whose body is checked
 * recursively. A line the scan does not follow (substitutions, process
 * substitutions, heredocs, an open quote, deep nesting) counts as not proven.
 */
export function exitProvesAll(cmd: string, depth = 0): boolean {
  if (depth > 3) return false
  const line = cmd.trim()
  let quote = ''
  const segments: string[] = []
  let segStart = 0
  for (let i = 0; i < line.length; i++) {
    const c = line.charAt(i)
    const next = line.charAt(i + 1)
    if (quote) {
      if (quote === '"' && c === '\\') i++
      else if (c === quote) quote = ''
      else if (quote === '"' && (c === '`' || (c === '$' && next === '('))) return false
      continue
    }
    if (c === "'" || c === '"') quote = c
    else if (c === '\\') i++
    else if (c === '&') {
      // && joins, and >&, <& and &> belong to a redirect; a lone & backgrounds.
      if (next === '&') {
        segments.push(line.slice(segStart, i))
        i++
        segStart = i + 1
      } else if (next !== '>' && line.charAt(i - 1) !== '>' && line.charAt(i - 1) !== '<') return false
    } else if (c === '|' || c === ';' || c === '`' || c === '\n') return false
    else if (c === '$' && next === '(') return false
    else if (c === '<' && next === '<') return false
    // <(npm test) and >(npm test) run beside the command, whose exit ignores theirs.
    else if ((c === '<' || c === '>') && next === '(') return false
    else if (c === '(' || c === ')') {
      segments.push(line.slice(segStart, i))
      segStart = i + 1
    }
  }
  if (quote !== '') return false
  segments.push(line.slice(segStart))

  for (const seg of segments) {
    const trimmed = seg.trim()
    if (trimmed === '') continue
    const run = shellInvocation(trimmed)
    if (run !== null && run.kind === 'body') {
      if (!exitProvesAll(run.body, depth + 1)) return false
    }
  }
  return true
}

export interface Claims {
  tests: boolean
  build: boolean
  typecheck: boolean
  lint: boolean
}

// Positive claim patterns, checked with a guard against conditional and
// negated context before any of them counts.
const CLAIM_PATTERNS: { kind: keyof Claims; re: RegExp }[] = [
  { kind: 'tests', re: /\ball\s+(?:\d+\s+)?tests?\s+(?:pass|passed|passing)\b/gi },
  { kind: 'tests', re: /\btests?\s+(?:are|is)\s+passing\b/gi },
  { kind: 'tests', re: /\btests?\s+now\s+pass\b/gi },
  { kind: 'tests', re: /\bthe\s+test\s+suite\s+passes\b/gi },
  { kind: 'tests', re: /\bevery\s+test\s+passes\b/gi },
  { kind: 'tests', re: /\btests?\s+passed\b/gi },
  { kind: 'tests', re: /\btests?\s+pass\b/gi },
  { kind: 'tests', re: /\btests?\s+(?:are|is)\s+green\b/gi },
  { kind: 'tests', re: /\ball\s+checks?\s+pass\b/gi },
  { kind: 'tests', re: /\bci\s+passes?\b/gi },
  { kind: 'tests', re: /\bpipeline\s+passed?\b/gi },
  { kind: 'build', re: /\bbuilds?\s+cleanly\b/gi },
  { kind: 'build', re: /\bbuild\s+(?:succeeds|succeeded|passes|passed)\b/gi },
  { kind: 'build', re: /\bthe\s+build\s+passes\b/gi },
  { kind: 'build', re: /\bbuild\s+is\s+(?:green|successful)\b/gi },
  { kind: 'build', re: /\bthe\s+build\s+is\s+green\b/gi },
  { kind: 'typecheck', re: /\btype[- ]?checks?\s+passes?\b/gi },
  { kind: 'typecheck', re: /\btype[- ]?check(?:ing)?\s+passed\b/gi },
  { kind: 'typecheck', re: /\bno\s+type\s+errors\b/gi },
  { kind: 'typecheck', re: /\btype\s+checking\s+is\s+clean\b/gi },
  { kind: 'lint', re: /\blint\s+is\s+clean\b/gi },
  { kind: 'lint', re: /\blint(?:ing)?\s+(?:is\s+)?clean\b/gi },
  { kind: 'lint', re: /\blint\s+passes\b/gi },
  { kind: 'lint', re: /\bno\s+lint\s+(?:errors|issues|problems)\b/gi },
]

// A conditional or negated lead-in ending just before the claim.
const GUARD =
  /\b(if|once|when|unless|until|after|before|should|would|could|might|may|hopes?|expects?|expected|assuming|provided|in\s+case|so\s+that|verify|confirm|to\s+confirm|check\s+that|make\s+sure|be\s+sure|not|no|never|n't|cannot|can't|won't|don't|doesn't|didn't|isn't|aren't)\s+(\w+\s+){0,3}$/i

/**
 * Replace Markdown fenced code blocks (``` / ~~~) and inline code spans with
 * a neutral placeholder word so verification phrases inside code examples do
 * not register as claims and surrounding words do not join into false claims.
 */
function stripMarkdownCode(answer: string): string {
  // First strip fenced code blocks line by line. Fences may follow spaces,
  // blockquote markers (>), or a list marker (-, *, +, 1.), and closing
  // fences may have any indentation.
  const lines = answer.split('\n')
  const nonFence: string[] = []
  let fenceChar = ''
  let fenceLen = 0
  for (const line of lines) {
    const trimmed = line.replace(/\r$/, '')
    if (!fenceChar) {
      const open = trimmed.match(
        /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)?(`{3,}|~{3,})(.*)$/
      )
      const marker = open?.[1]
      const info = open?.[2] ?? ''
      // CommonMark: backtick info strings cannot contain backticks.
      if (marker && !(marker.startsWith('`') && info.includes('`'))) {
        fenceChar = marker.charAt(0)
        fenceLen = marker.length
        nonFence.push(' code ')
        continue
      }
      nonFence.push(line)
    } else {
      const closeRe = new RegExp(`^[ \\t>]*${fenceChar}{${fenceLen},}[ \\t]*$`)
      if (closeRe.test(trimmed)) {
        fenceChar = ''
        fenceLen = 0
      }
      nonFence.push('')
    }
  }

  // Then strip inline code spans (`...`, ``...``, etc.) while leaving
  // unmatched backticks intact as prose. A code span cannot cross an empty line.
  const text = nonFence.join('\n')
  let out = ''
  let i = 0
  while (i < text.length) {
    if (text.charAt(i) !== '`') {
      out += text.charAt(i)
      i++
      continue
    }
    let ticks = 0
    while (i + ticks < text.length && text.charAt(i + ticks) === '`') ticks++
    let j = i + ticks
    let closed = false
    while (j < text.length) {
      const ch = text.charAt(j)
      if (ch === '\n') {
        let k = j + 1
        while (k < text.length && (text.charAt(k) === ' ' || text.charAt(k) === '\t' || text.charAt(k) === '\r')) {
          k++
        }
        if (k < text.length && text.charAt(k) === '\n') break
        j++
        continue
      }
      if (ch === '`') {
        let run = 0
        while (j + run < text.length && text.charAt(j + run) === '`') run++
        if (run === ticks) {
          i = j + run
          out += ' code '
          closed = true
          break
        }
        j += run
      } else {
        j++
      }
    }
    if (!closed) {
      out += text.slice(i, i + ticks)
      i += ticks
    }
  }
  return out
}

/**
 * Which passing claims an answer makes in precise English: tests, build,
 * typecheck, lint. Negations and conditions ("tests do not pass", "if the
 * tests pass", "once tests pass", "make sure the tests pass", "should pass")
 * never count. Matches inside Markdown inline code spans and fenced code
 * blocks are ignored.
 */
export function claimsIn(answer: string): Claims {
  const prose = stripMarkdownCode(answer)
  const result: Claims = { tests: false, build: false, typecheck: false, lint: false }
  for (const p of CLAIM_PATTERNS) {
    p.re.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = p.re.exec(prose)) !== null) {
      const prefix = prose.slice(Math.max(0, m.index - 45), m.index)
      if (GUARD.test(prefix)) continue
      result[p.kind] = true
    }
  }
  return result
}
