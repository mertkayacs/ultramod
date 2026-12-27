import { test, expect, describe } from 'claude-code/testing'
import { commandKind, commandKinds, claimsIn, exitProvesAll } from '../hooks/lib/claims'

describe('commandKind', () => {
  const CASES: [string, string | null][] = [
// test commands from the brief
  ['npm test', 'test'],
  ['npm run test', 'test'],
  ['npm run test:unit', 'test'],
  ['pnpm -r test', 'test'],
  ['yarn test', 'test'],
  ['npx vitest run', 'test'],
  ['npx jest', 'test'],
  ['python -m pytest', 'test'],
  ['uv run pytest', 'test'],
  ['uv run --project app pytest', 'test'],
  ['uv run --project=app pytest -q', 'test'],
  ['uv --project app run pytest', 'test'],
  ['uv --directory app run --project lib pytest', 'test'],
  ['go test ./...', 'test'],
  ['cargo test', 'test'],
  ['./gradlew test', 'test'],
  ['mvn -q test', 'test'],
  ['make check', 'test'],
  ['make test', 'test'],
  ['rspec spec/', 'test'],
  ['phpunit tests/', 'test'],
  ['deno test', 'test'],
  ['deno task test', 'test'],
  ['deno task check', 'test'],
  ['deno task --cwd web test', 'test'],
  ['deno task -j 4 test', 'test'],
  ['deno task --lock deno.lock test', 'test'],
  ['deno task --quiet test --watch', 'test'],
  ['dotnet test', 'test'],
  ['./node_modules/.bin/vitest run', 'test'],
  ['pnpm exec vitest run', 'test'],
  ['pnpm exec -- vitest run', 'test'],
  ['pnpm dlx vitest run', 'test'],
  // a version pin on the tool is not part of its name
  ['npx vitest@3 run', 'test'],
  ['npx --yes jest@29', 'test'],
  ['bunx vitest@latest', 'test'],
  ['pnpm dlx vitest@3.2.4 run', 'test'],
  ['npx eslint@9 .', 'lint'],
  ['npx tsc@5.9.3 --noEmit', 'typecheck'],
  ['npm exec vitest@3', 'test'],
  // pnpm and bun run a bin by name, as yarn does
  ['pnpm vitest run', 'test'],
  ['bun vitest run', 'test'],
  ['yarn vitest run', 'test'],
  ['pnpm jest', 'test'],
  ['pnpm tsc --noEmit', 'typecheck'],
  ['bun eslint .', 'lint'],
  // npm run has an alias
  ['npm run-script test', 'test'],
  ['npm run-script build', 'build'],
  ['npm run-script lint', 'lint'],
  ['npm run-script typecheck', 'typecheck'],
  ['pnpm run-script test:unit', 'test'],
  // global option values are not the script name
  ['npm --prefix web test', 'test'],
  ['npm --prefix web run test', 'test'],
  ['pnpm --dir web test', 'test'],
  ['pnpm -C web test', 'test'],
  ['pnpm --filter web test', 'test'],
  ['npm --prefix lint test', 'test'],
  ['pnpm --dir web vitest run', 'test'],
    // typecheck
    ['tsc --noEmit', 'typecheck'],
    ['tsc -p .', 'typecheck'],
    ['npm run typecheck', 'typecheck'],
    ['npm run type-check', 'typecheck'],
    ['npx tsc --noEmit', 'typecheck'],
    // build
    ['npm run build', 'build'],
    ['cargo build', 'build'],
    ['go build ./...', 'build'],
    ['deno task build', 'build'],
    // lint
    ['deno lint', 'lint'],
    ['deno task lint', 'lint'],
    ['eslint .', 'lint'],
    ['ruff check', 'lint'],
    ['uv --directory app run ruff check', 'lint'],
    ['cargo clippy', 'lint'],
    ['npm run lint', 'lint'],
    ['golangci-lint run', 'lint'],
    ['go vet ./...', 'lint'],
    // not anything
    ['npm run dev', null],
    ['npm install', null],
    ['npm run publish', null],
    ['npm publish', null],
    ['npm test --help', null],
    ['vitest --help', null],
    ['echo hello', null],
    ['git status', null],
    ['make all', null],
    ['deno task', null],
    ['deno task dev', null],
    ['deno task --cwd test dev', null],
    ['deno task test --help', null],
    ['cargo fmt', null],
    ['python script.py', null],
    ['uv run app.py', null],
    ['uv run --project pytest app.py', null],
    ['uv --directory pytest run app.py', null],
    ['uv --directory run pip install pytest', null],
    ['uv add pytest', null],
    ['uv -V run pytest', null],
    ['uv -h run pytest', null],
    ['node server.js', null],
    ['npx create-react-app@latest app', null],
    ['npx prettier@3 --write .', null],
    ['npm run-script dev', null],
    ['pnpm install', null],
    ['pnpm add -D vitest', null],
    ['pnpm --dir web install', null],
    ['npm --prefix web run dev', null],
    ['pnpm --filter test run dev', null],
    ['pnpm dev', null],
    ['bun install', null],
    ['bun run dev', null],
    ['pnpm vitest --help', null],
    // strongest kind wins
    ['npm run build && npm test', 'test'],
    ['tsc --noEmit && npm run build', 'typecheck'],
    ['npm run build && eslint .', 'build'],
    ['npm run build; git status', 'build'],
  ]

  for (const [cmd, want] of CASES) {
    test(`kind of ${cmd}`, () => {
      expect(commandKind(cmd)).toBe(want)
    })
  }
})

describe('commandKinds', () => {
  test('returns each check once and keeps the strongest kind first', () => {
    expect(commandKinds('npm run build && npm test')).toEqual(['test', 'build'])
    expect(commandKinds('eslint . && tsc --noEmit && npm test && npm run build && npm test'))
      .toEqual(['test', 'typecheck', 'build', 'lint'])
  })

  test('ignores quoted commands, help and unrelated steps', () => {
    expect(commandKinds('echo "npm test && npm run build" && npm test --help')).toEqual([])
    expect(commandKinds('cd app && npm run build')).toEqual(['build'])
  })
})

describe('claimsIn', () => {
  const POSITIVE: [string, string][] = [
    ['all tests pass', 'tests'],
    ['All tests pass.', 'tests'],
    ['tests are passing', 'tests'],
    ['tests now pass', 'tests'],
    ['the test suite passes', 'tests'],
    ['all 42 tests passed', 'tests'],
    ['every test passes', 'tests'],
    ['the tests passed after the fix', 'tests'],
    ['build succeeds', 'build'],
    ['the build succeeds', 'build'],
    ['builds cleanly', 'build'],
    ['the project builds cleanly', 'build'],
    ['the build passes', 'build'],
    ['build passed', 'build'],
    ['type check passes', 'typecheck'],
    ['the type check passes', 'typecheck'],
    ['no type errors', 'typecheck'],
    ['there are no type errors', 'typecheck'],
    ['typecheck passes', 'typecheck'],
    ['lint is clean', 'lint'],
    ['lint passes', 'lint'],
    ['linting is clean', 'lint'],
    ['no lint errors', 'lint'],
    ['all tests pass and the build succeeds', 'build'],
    ['the build is green', 'build'],
    ['tests are green', 'tests'],
    ['build is successful', 'build'],
    ['type checking is clean', 'typecheck'],
    ['all checks pass', 'tests'],
    ['ci passes', 'tests'],
    ['pipeline passed', 'tests'],
    ['a quick check shows all tests pass', 'tests'],
    ['I ran the check and all tests pass', 'tests'],
    ['the final check: all tests pass', 'tests'],
  ]

  const NEGATIVE: string[] = [
    'tests do not pass',
    'the tests are not passing',
    'if the tests pass',
    'once tests pass',
    'when the tests pass',
    'make sure the tests pass',
    'be sure the tests pass',
    'the tests should pass',
    'run the tests to confirm',
    'not all tests pass',
    'I hope the tests pass',
    'assuming the tests pass',
    'unless the build passes',
    'verify that the build passes',
    'the tests might pass',
    'if there are no type errors, ship it',
    'the tests haven\'t passed',
    'the tests hadn\'t passed',
    'the tests wouldn\'t pass',
    'the tests shouldn\'t pass',
    'the tests mustn\'t pass',
    'the tests needn\'t pass',
    'Check that all tests pass',
    'check that the build passes',
    'Please check that the type check passes',
    'double-check that lint is clean',
    'You may want to check that all tests pass before merging',
  ]

  test('positive phrases count', () => {
    for (const [answer, _kind] of POSITIVE) {
      const c = claimsIn(answer)
      expect(c.tests || c.build || c.typecheck || c.lint, answer).toBe(true)
    }
  })

  test('the right flag is set', () => {
    expect(claimsIn('all tests pass').tests).toBe(true)
    expect(claimsIn('build succeeds').build).toBe(true)
    expect(claimsIn('type check passes').typecheck).toBe(true)
    expect(claimsIn('lint is clean').lint).toBe(true)
    const multi = claimsIn('All tests pass, the build succeeds and lint is clean')
    expect(multi.tests && multi.build && multi.lint).toBe(true)
    expect(multi.typecheck).toBe(false)
  })

  test('negations and conditions never count', () => {
    for (const answer of NEGATIVE) {
      const c = claimsIn(answer)
      expect(c.tests || c.build || c.typecheck || c.lint, answer).toBe(false)
    }
  })

  test('plain statements make no claim', () => {
    const c = claimsIn('I refactored the parser and added two files.')
    expect(c.tests || c.build || c.typecheck || c.lint).toBe(false)
  })

  test('inline code spans do not count as claims', () => {
    const cases = [
      'The receipt warns on `tests pass`.',
      'Look for `build succeeds` in the summary.',
      'The pattern matches `type check passes` in prose.',
      'Mentioning `lint is clean` in backticks is an example.',
      'Multiple examples: `tests pass`, `build succeeds`, `type check passes`, and `lint is clean`.',
      'Double backticks `` `tests pass` and build succeeds `` stay ignored.',
    ]
    for (const answer of cases) {
      const c = claimsIn(answer)
      expect(c.tests || c.build || c.typecheck || c.lint, answer).toBe(false)
    }
  })

  test('fenced code blocks do not count as claims', () => {
    const cases = [
      'Example output:\n```\ntests pass\nbuild succeeds\ntype check passes\nlint is clean\n```',
      'Example markdown:\n```markdown\nAll tests pass and the build succeeds.\nThe type check passes and lint is clean.\n```',
      'Tilde fence:\n~~~\ntests pass\nbuild succeeds\ntype check passes\nlint is clean\n~~~',
      'Nested fence:\n````md\n```\ntests pass\n```\n````',
    ]
    for (const answer of cases) {
      const c = claimsIn(answer)
      expect(c.tests || c.build || c.typecheck || c.lint, answer).toBe(false)
    }
  })

  test('prose claims and negations still work alongside code examples', () => {
    const mixed = claimsIn(
      'The example `build succeeds` is just docs, while tests pass and lint is clean.'
    )
    expect(mixed.tests).toBe(true)
    expect(mixed.lint).toBe(true)
    expect(mixed.build).toBe(false)
    expect(mixed.typecheck).toBe(false)

    const negated = claimsIn(
      '```\nbuild succeeds\n```\nDo not assume tests pass, and verify that the type check passes.'
    )
    expect(negated.tests || negated.build || negated.typecheck || negated.lint).toBe(false)
  })

  test('code replacement does not join surrounding words into false claims', () => {
    const cases = [
      'The build `never` succeeds.',
      "The tests `don't` pass.",
      'The build\n```\nnever\n```\nsucceeds.',
    ]
    for (const answer of cases) {
      const c = claimsIn(answer)
      expect(c.tests || c.build || c.typecheck || c.lint, answer).toBe(false)
    }
  })

  test('fenced blocks in list items and blockquotes close cleanly', () => {
    const afterList = claimsIn('- ```\n  npm test\n  ```\n\nThe build succeeds.')
    expect(afterList.build).toBe(true)
    expect(afterList.tests).toBe(false)

    const afterQuote = claimsIn('> ```\n> tests pass\n> ```\n\nLint is clean.')
    expect(afterQuote.lint).toBe(true)
    expect(afterQuote.tests).toBe(false)
  })

  test('unmatched backticks across an empty line do not swallow middle paragraphs', () => {
    const answer = 'First paragraph with a stray ` backtick.\n\nAll tests pass.\n\nThird paragraph with another ` backtick.'
    const c = claimsIn(answer)
    expect(c.tests).toBe(true)
  })
})

describe('exitProvesAll', () => {
  const PROVES = [
    'npm test',
    'cd app && npm test',
    'npm run build && npm test',
    'npm test 2>&1',
    'npm test > out.log 2>&1',
    'npm test &> out.log',
    'npm test >&2',
    'FOO=1 npm test',
    '(cd app && npm test)',
    '[ -f package.json ] && npm test',
    'echo "a;b|c" && npm test',
    "echo 'a || b' && npm test",
    'npm test -- --grep "a || b"',
    'npm test -- -t foo\\|bar',
    'npm test -- -t "a; b"',
    'cd app &&   npm test\n',
    'npm run build \\\n  && npm test',
    'bash -c "npm run build && npm test"',
    'bash -lc "npm test"',
    "sh -c 'npm run build && npm test'",
  ]
  const NOT = [
    'npm test || true',
    'npm test; echo done',
    'npm test | tail -20',
    'npm test 2>&1 | tail -20',
    'cd app && npm test | tee test.log',
    'npm test & wait',
    'npm test\necho done',
    'npm test && echo ok || echo bad',
    'npm test || exit 1',
    'echo $(npm test)',
    'echo `npm test`',
    'cat <<EOF\nnpm test\nEOF',
    "npm test 'unterminated",
    'npm test "unterminated',
    'npm test --reporter=a|b',
    'bash -c "npm test || true"',
    'bash -c "npm test; echo done"',
    'bash -c "npm run build; npm test"',
    "sh -c 'npm test | tee log'",
    'bash -lc "npm test & wait"',
    'cd app && bash -c "npm test || true"',
    '(bash -c "npm test || true")',
    'bash -c \'bash -c "npm test || true"\'',
  ]
  for (const cmd of PROVES) {
    test(`a zero exit proves ${JSON.stringify(cmd)}`, () => {
      expect(exitProvesAll(cmd)).toBe(true)
    })
  }
  for (const cmd of NOT) {
    test(`a zero exit does not prove ${JSON.stringify(cmd)}`, () => {
      expect(exitProvesAll(cmd)).toBe(false)
    })
  }
})

describe('aitmpl review round (1.0.6)', () => {
  test('a negated test run is no test result', () => {
    for (const cmd of ['! npm test', 'if ! npm test; then echo broken; fi', '! pytest -q']) {
      expect(commandKind(cmd)).toBeNull()
    }
    expect(commandKind('npm test -- --grep "!slow"')).toBe('test')
    expect(commandKind('! npm test && npm run build')).toBe('build')
  })

  test('a zero exit does not vouch for a process substitution', () => {
    expect(exitProvesAll('cat <(npm test)')).toBe(false)
    expect(exitProvesAll('npm test > >(tee test.log)')).toBe(false)
    expect(exitProvesAll('npm test 2>&1')).toBe(true)
    expect(exitProvesAll('npm test -- --grep "<(x)"')).toBe(true)
  })
})
