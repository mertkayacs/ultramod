# Changelog

## [1.2.0](https://github.com/mertkayacs/ultramod/compare/v1.1.1...v1.2.0) (2026-12-27)


### Features

* **compact:** add /ultra compact and /ultra compact preview ([#108](https://github.com/mertkayacs/ultramod/issues/108)) ([e36c6fb](https://github.com/mertkayacs/ultramod/commit/e36c6fb23db672e79da5c17f091d6d61d8805473))
* **doctor:** show effective notify and compact thresholds ([#109](https://github.com/mertkayacs/ultramod/issues/109)) ([07455e8](https://github.com/mertkayacs/ultramod/commit/07455e874955ab12c10c9119f43f8730c3c3ea8d))
* **help:** list every /ultra command with arguments and owning mod ([#106](https://github.com/mertkayacs/ultramod/issues/106)) ([3a04ff4](https://github.com/mertkayacs/ultramod/commit/3a04ff4ace6b9c9d8a947737a19a2224ab27abf7))
* **receipts:** add /ultra receipts history, detail, and json output ([#110](https://github.com/mertkayacs/ultramod/issues/110)) ([88af0bf](https://github.com/mertkayacs/ultramod/commit/88af0bf02b08df81e938b6ec8436b9173b4c5c25))
* **sets:** describe each set and list mods with /ultra sets &lt;name&gt; ([#107](https://github.com/mertkayacs/ultramod/issues/107)) ([40ddaf6](https://github.com/mertkayacs/ultramod/commit/40ddaf6f097cb1b697161e32256d5f48d43a19e3))


### Bug Fixes

* clear stored receipt history on /clear regardless of enabled mods ([#123](https://github.com/mertkayacs/ultramod/issues/123)) ([fd2707d](https://github.com/mertkayacs/ultramod/commit/fd2707da73d7fe794d8264e596b2d880cdc9bf20))
* **doctor:** report failed Claude probes instead of missing/uninstalled ([#90](https://github.com/mertkayacs/ultramod/issues/90)) ([3d456ba](https://github.com/mertkayacs/ultramod/commit/3d456ba98c4c1467f1d6cf9afc969a7f38b6e6f8))
* **format:** show sub-cent positive costs as &lt;$0.01 ([#103](https://github.com/mertkayacs/ultramod/issues/103)) ([e9d3497](https://github.com/mertkayacs/ultramod/commit/e9d3497ce0a98b1e9dcf2df13dc5ec483a026f8d))
* **guard:** list secret-path allowances in /ultra allow ([#100](https://github.com/mertkayacs/ultramod/issues/100)) ([abe7b0d](https://github.com/mertkayacs/ultramod/commit/abe7b0db2081d957d32f3e5011288ff5281d2a37))
* **guard:** read the -c script after joined -o and -O shell options ([697f797](https://github.com/mertkayacs/ultramod/commit/697f797db51d492a4cd68065bca3d2b24eced187)), closes [#127](https://github.com/mertkayacs/ultramod/issues/127)
* **hud:** load active project set before starting HUD timer ([#93](https://github.com/mertkayacs/ultramod/issues/93)) ([120cf54](https://github.com/mertkayacs/ultramod/commit/120cf5411bdd5644705abbda3918b476d9fc1448))
* **hud:** turn unknown rate-limit kinds into readable labels ([#101](https://github.com/mertkayacs/ultramod/issues/101)) ([0a8914c](https://github.com/mertkayacs/ultramod/commit/0a8914c00b88307d4bdc87e594ba4e75fc9c2fe2))
* **installer:** stop the install when the marketplace query fails ([9d6b503](https://github.com/mertkayacs/ultramod/commit/9d6b503aa29de62e727aa8595e44b767f7b83bd4)), closes [#129](https://github.com/mertkayacs/ultramod/issues/129)
* **receipts:** check exitProvesAll recursively for shell -c scripts ([#126](https://github.com/mertkayacs/ultramod/issues/126)) ([d807c2f](https://github.com/mertkayacs/ultramod/commit/d807c2f1fcaea7181b3d8901d9d0c4be3e216740))
* **receipts:** ignore verification phrases inside Markdown code ([#120](https://github.com/mertkayacs/ultramod/issues/120)) ([778e169](https://github.com/mertkayacs/ultramod/commit/778e1692f680441a1c9c41cf0718ef04c23be47a))
* **receipts:** keep every check from a passing && chain ([#121](https://github.com/mertkayacs/ultramod/issues/121)) ([19fad96](https://github.com/mertkayacs/ultramod/commit/19fad968af66961f94d73d428e045f9715bac192))
* retry user pin reads after transient failure ([#92](https://github.com/mertkayacs/ultramod/issues/92)) ([b12cfe3](https://github.com/mertkayacs/ultramod/commit/b12cfe3c4e9ddb170e9bb2cf6f31b7d94aebd77d))
* **secrets:** list allowed paths when the guard is off ([#111](https://github.com/mertkayacs/ultramod/issues/111)) ([7e1a3da](https://github.com/mertkayacs/ultramod/commit/7e1a3da75eb81ec3487b43aca5847e868f8f0a25))
* **tests:** treat Jest and Vitest snapshot files as test files ([#104](https://github.com/mertkayacs/ultramod/issues/104)) ([1ef37dc](https://github.com/mertkayacs/ultramod/commit/1ef37dcc641f23ce985cf19ced8923e28ca2be94))
* **undo:** report no snapshots for /ultra undo &lt;n&gt; on an empty list ([5a4cd36](https://github.com/mertkayacs/ultramod/commit/5a4cd36614941bea54cb6d2f6da968cc50a3ce26)), closes [#130](https://github.com/mertkayacs/ultramod/issues/130)

## [1.1.1](https://github.com/mertkayacs/ultramod/compare/v1.1.0...v1.1.1) (2026-12-26)


### Bug Fixes

* **claims:** classify deno task runs in receipts ([#84](https://github.com/mertkayacs/ultramod/issues/84)) ([f07cfbe](https://github.com/mertkayacs/ultramod/commit/f07cfbecad5b9f87e1b23e3f23539b941220c9cb))
* **claims:** skip package manager option values when classifying commands ([#69](https://github.com/mertkayacs/ultramod/issues/69)) ([24ba23b](https://github.com/mertkayacs/ultramod/commit/24ba23bfca0139186d37a1056823f2a489b10766))
* **claims:** skip uv option values in receipts ([#85](https://github.com/mertkayacs/ultramod/issues/85)) ([64ce8fb](https://github.com/mertkayacs/ultramod/commit/64ce8fbb64df44878f417f0233d18bdad1f42ba0))
* **tidy:** support Windows project paths in relativeTo ([#53](https://github.com/mertkayacs/ultramod/issues/53)) ([1901954](https://github.com/mertkayacs/ultramod/commit/190195464da484c3f493fef8d8642ebc661e592d))

## [1.1.0](https://github.com/mertkayacs/ultramod/compare/v1.0.13...v1.1.0) (2026-12-13)


### Features

* **guard:** ask before forced branch switches that discard local changes ([#54](https://github.com/mertkayacs/ultramod/issues/54)) ([d5fd932](https://github.com/mertkayacs/ultramod/commit/d5fd932e4450b1f3721040ea8156f78d884ea55e)), closes [#49](https://github.com/mertkayacs/ultramod/issues/49)
* **secrets:** guard more credential files and the gh hosts file ([#43](https://github.com/mertkayacs/ultramod/issues/43)) ([9d8332a](https://github.com/mertkayacs/ultramod/commit/9d8332ad59f6e22688fd6c53a46b03663e9f64a8))
* **secrets:** redact OpenRouter, Groq and xAI API keys ([#42](https://github.com/mertkayacs/ultramod/issues/42)) ([37146e8](https://github.com/mertkayacs/ultramod/commit/37146e834316b91d06fab3c90a61c592bd34cc53))

## 1.0.13 (2026-10-17)

### Fixes
- receipts, hud: on Claude Code 2.1.302 and later, a subagent's `turn.start` no longer replaces the main turn's receipt collector or HUD timer. Engines without subagent starts keep the same behavior

## 1.0.12 (2026-10-11)

### Security
- pins: project pin approvals are checked against fresh file text instead of an mtime cache, so editing `.claude/pins.md` requires approval again even when the timestamp is restored. The README and plugin README now state that project approval covers only the exact file text in the current session

## 1.0.11 (2026-10-10)

Review feedback from the buildwithclaude listing. Each change has a test that fails on 1.0.10.

### Security
- pins: a project's `.claude/pins.md` is repository content, so a clone could ship rules that the mod then put into the system prompt as "pinned rules from the user". Its lines are now data until you read them with `/ultra pins` and approve them with `/ultra pins approve`. The approval covers that exact text for the session: a changed file, or a new session, needs approving again, and one notice tells you when a project file is waiting. `~/.claude/pins.md` is yours and needs no approval. `/ultra pin <text>` into a new file, or into one you already approved, keeps it approved; into a file with unapproved lines it adds the line and leaves the file waiting

## 1.0.10 (2026-10-10)

Fixes for three findings from the third review of the claude-code-templates listing (cubic and Greptile, against 1.0.9). Each fix has a test that fails on 1.0.9.

### Fixes
- secrets: the last stdout redirect decides where the output goes, as in the shell. `cat .env > /dev/null > /dev/stderr` and `cat .env > out.txt >&2` still print the file and are refused, while `cat .env > /dev/stderr > out.txt` and `cat .env > out.txt 2>&1` write to a file and pass
- sets: the project root counts as loaded only after its set is published. A failed write after `/cd` is retried on the next call instead of keeping the previous project's set
- guard: on native Windows `remove-index.ps1` accepts the per-operation index names (`ultramod-index-<id>`, `ultramod-restore-index-<id>`), so snapshots and undo no longer leave their temporary index behind. It still refuses any other file name

## 1.0.9 (2026-10-10)

Fixes from Greptile's second review of the claude-code-templates listing. Each fix has a test that fails on 1.0.8.

### Fixes
- secrets: a redirect only hides a read when it goes to a file. `cat .env > /dev/stderr`, `> /dev/stdout`, `> /dev/fd/N`, `> /proc/self/fd/N` and `> >(cat)` still print the file into the Bash output, so they are refused like a plain `cat .env`. Words after a redirect are checked too (`cat > out .env`)
- guard: `git stash drop` and `git stash clear` no longer promise a snapshot. The snapshot saves the work tree, not the stash entries being deleted, so `/ultra undo` could not bring them back
- guard: each snapshot and each restore writes through a temporary index of its own (`ultramod-index-<id>`, `ultramod-restore-index-<id>`), so two sessions in one work tree no longer delete each other's index mid-snapshot
- sets: after `/cd` or a worktree move the project's own saved set is loaded before the next check. The set read for the first project stayed active, and a later toggle saved it under the new project

## 1.0.8 (2026-10-09)

Fixes from the third review round on the claude-code-templates listing.

### Fixes
- guard: `git clean` reads its options only before `--`, so `git clean -f -- -nfile` is held (it read as a dry run and passed) and `git clean -f -- -Xfile` keeps its snapshot
- pins: `/ultra pin` without a known project root writes nothing and says so (it wrote a relative `.claude/pins.md` that `/ultra pins` never reads)
- notify, guard: under WSL the notifier script path goes through `wslpath` and the temporary index goes through `rm -f`, also when `WSLENV` carries `OS=Windows_NT` over
- notify: on Windows the notification icon stays for the balloon's five seconds before it is removed (it went after two)

## 1.0.7 (2026-10-09)

### Fixes
- hooks: the checked tools are named by an anchored pattern (`/^(?:Bash|Read|Edit|MultiEdit|Write|NotebookEdit|Grep|Glob)$/`) instead of a list, so the module typechecks against the tool declarations of any Claude Code build, including builds without Grep, Glob or MultiEdit. The same eight tools are checked

## 1.0.6 (2026-10-09)

Fixes for the second review round on the claude-code-templates listing (cubic, 15 findings against 1.0.1). Each fix has a test that fails on 1.0.5.

### Security
- guard: env options no longer hide the command after them: `env -0 rm -rf /`, `env -v`, `env --debug`, `env -u X`, `env -S 'rm -rf /'` and `env -S '-i' rm -rf /` (env splits the value into more arguments) are all checked; `env -S` nested more than eight levels deep is asked about as `unchecked`
- guard: `bash /dev/stdin <<EOF`, `sh /dev/fd/0` and `source /dev/stdin` read the heredoc like `bash -s`, so its body is checked
- guard: SQL is also read word by word as the shell passes it, with `$'...'` escapes decoded and PostgreSQL's comment rule (`--` needs no blank after it), so `psql -c $'DROP--x\nTABLE users'` and `$'DROP\tTABLE users'` are held
- guard: SQL piped into a carrier behind a remote runner (`echo 'DROP TABLE users' | docker exec -i db psql`, `kubectl exec`, `ssh`) is checked
- guard: a command that sets `GIT_DIR` or `GIT_WORK_TREE` after an env option (`env -u X GIT_DIR=..`), or starts in another directory (`env -C`, `sudo -D`), is not promised a snapshot of the session's repository
- secrets: a glob is also read as the names it spells, so `cat client-cert.pem*` and `cat *.pem` are refused; `cp` of a secret glob to stdout counts as a read
- secrets: `command env -0` and other wrapped or optioned env dumps count as dumps in strict mode; `env -i`, which prints only the pairs it is given, does not
- guard: the approval dialog masks known token formats in the full command

### Fixes
- guard: `git clean -x` and `-X` are no longer promised an undo, since a snapshot does not hold ignored files
- guard: from a subdirectory, `git -C .. reset --hard` inside the same work tree gets its snapshot (it was treated as another repository)
- undo: a path that starts with a space is checked for conflicts before a restore (git's NUL-separated output is no longer trimmed)
- receipts: `! npm test` and `cat <(npm test)` no longer count as passing tests
- compact: a compaction another hook vetoes counts as failed, so auto mode tries again on the next turn

## 1.0.5 (2026-10-09)

Plugin directory release: the hooks module is rebuilt so the directory's analyzer can read every hook. Behaviour is the same unless noted.

### Changes
- hooks: every hook is a named function at the top of `hooks/register.tsx`, registered on its own line as `on("event", hook)`. The engine's `$` goes only to `createApi`, and `next` never leaves the hook that received it. Mods are now plain steps (`check`, `watch`, `turnComplete`, `append`, `compose` and the lifecycle steps) that return values, run by `core/runtime.ts`; the middleware dispatcher is gone
- tool.call: two registrations. The check hook, on the eight tools guard, secrets, tests and tidy read, answers only `next(e)` or `{ deny }` and refuses when it fails; the watch hook on every tool counts the call and adds the loops line
- no permission hook and no prompt hook: the unused `tool.check` and `prompt.submit` registrations are removed
- guard: on Windows the snapshot's temporary index is removed by a shipped script, `scripts/remove-index.ps1`, which removes only Ultra Mod's two index files, instead of an inline `cmd /c del`
- facade: no accessors and no `.then` chains; the one file write is `fs.writePins`, which writes only `<project root>/.claude/pins.md`; unused forwards (`$.ui.status`, `$.ui.close`, `$.ui.invalidate`, `$.session.id`, `$.store.delete`, `$.store.keys`) and the unused `TERM_PROGRAM` read are gone
- notify and compact run their turn-end work before the turn's result is passed on instead of after; the receipt still goes under the answer
- `/ultra doctor` reports the real version (it said 1.0.0)
- plugin README: what each hook decides and when, what the hooks change, what goes to the notifier, the exact commands it runs, the files it writes and the environment variables it reads, plus the install line
- listing: new description and keywords

## 1.0.4 (2026-10-09)

### Changes
- guard, tests: neither mod answers a permission check any more. They used to turn the engine's `ask` into `allow` for a call you had approved in their own dialog; now Claude Code's own prompt can follow the Ultra Mod dialog
- notify: the macOS and Windows notifiers run shipped scripts (`scripts/notify.applescript`, `scripts/notify.ps1`) instead of inline `osascript -e` and `powershell -Command` programs; under WSL the script path goes through `wslpath -w`
- directory: a listing icon (`.claude-plugin/icon.png`) and a plugin README that says what each hook decides, which programs run and why, which files are written, and that nothing leaves the machine

## 1.0.3 (2026-10-09)

### Fixes
- install: the plugin manifest no longer uses the `options` key on the default-set setting, which some Claude Code releases reject with `userConfig.set: Unrecognized key: "options"`; the allowed set names are listed in the description and still checked by the plugin
- docs: install with one command (`/plugin install ultramod --marketplace mertkayacs/ultramod`), and what to do about `Plugin "ultramod" not found in any configured marketplace`

## 1.0.2 (2026-10-09)

### Fixes
- undo: the snapshot commit carries its own author, so snapshots work on a machine with no git `user.name` or `user.email` (a fresh CI image or laptop); before, the guard logged "git commit-tree failed" and `/ultra undo` had nothing to restore
- tests: fake keys in the redaction tests are split into string parts, so plugin registries and secret scanners no longer read them as leaked secrets

## 1.0.1 (2026-10-09)

Hardening release. Reviewers on two listing PRs filed 74 findings against 1.0.0; each one is fixed with a test or answered with evidence.

### Security
- guard: `..` in rm paths is resolved, so `rm -rf node_modules/../../*` is no longer treated as a safe root
- guard: wrapped commands are checked (`sudo sh -c`, `bash -lc`, `env`, `timeout`, `nice`, `eval`, quoted shells like `| "sh"`)
- guard: SQL sent through `docker exec`, `kubectl exec`, `ssh` and similar wrappers is classified
- guard: a command after a heredoc on the same line is no longer hidden inside it
- guard: `kubectl` global flags that take values (`--server`, `--token`, `-s`) no longer hide the verb
- guard: commands quoted back to the model, notifications, logs and snapshot messages are redacted
- secrets: `node --env-file=.env -e ...` and similar runner reads of a protected env file are refused
- secrets: `printenv --null` and `env -0` count as environment dumps in strict mode
- secrets: a later hook's deny text or context is redacted before it reaches the model
- secrets: redaction runs in linear time (1 MB of adversarial text in under 50 ms)
- tidy: `docs/../notes.md` and wildcard look-alike folders no longer slip past the allowlist
- notify: notification text travels as data on every platform, so a folder name cannot inject script
- guard: a second, adversarial review round: shell keywords (`if`, `for`, `{ }`, `!`), quoted heredoc delimiters, `bash -c "$(curl ..)"`, `bash <(curl ..)`, here-strings into a shell, backtick pairing, brace expansion and `$IFS` tricks, `git push -fu`, SQL with comments, subshells after a pipe, and nesting deeper than the guard reads (now asked about as `unchecked`)
- secrets: input redirects (`< .env cat`), globs (`cat .env*`), private keys cut off before their END line, and `AWS_SECRET_ACCESS_KEY` values

### Fixes
- undo: restoring a snapshot keeps tracked files created after it (real git test)
- undo: snapshot refs taken in the same second no longer overwrite each other
- undo: snapshots work from a subdirectory, a restore never deletes a file that took the place of a snapshot folder (it names the conflict instead), and snapshots now belong to one worktree (`refs/worktree/ultramod/snapshots/`; snapshots made by 1.0.0 are no longer listed)
- guard: `/ultra allow server.pem` reaches the secrets mod instead of being stored as a risk id
- receipts: a test piped into another command or followed by `;` or `||` does not count as a pass
- receipts: `npx vitest@3`, `pnpm vitest`, `bun vitest` and `npm run-script test` count as test runs
- tests: new test files, notebook cells, `.skip.each`/`.only.each` and git global options are checked
- notify: the "needs you" notification arrives while the question is still open
- compact: no repeated auto-compaction while context stays high; `/clear` drops old receipts
- loops, pins, HUD, pane and doctor: smaller fixes listed in the review triage

## 1.0.0 (2026-10-07)

Initial release.

### Mods
- hud: context bar, limits, turn time, cost, model, set badge
- receipts: files, commands, tests, cost, claim check
- guard: risky command prompts with undo snapshots
- secrets: blocks secret reads, redacts output
- tests: guards skip/focus markers and assertion drops
- notify: desktop notifications for long turns and waits
- compact: warn at 70%, offer at 85%, auto at 88% (marathon)
- loops: stops retry loops (3rd same failure, 2nd edit miss)
- pins: adds .claude/pins.md to system prompt (session scope)
- tidy: asks before new docs outside allowlist

### Sets
- essentials (default): balanced everyday work
- strict: team repos, production code
- flow: fewest interruptions
- marathon: long unattended runs
- quiet: safety only, nothing drawn

### Commands
- `/ultra`: control pane
- `/ultra set <name>`: switch set
- `/ultra sets`: list sets
- `/ultra undo [n]`: snapshots
- `/ultra allow <risk id|path>`: session allow
- `/ultra pin <text>`: add pin
- `/ultra pins`: list pins
- `/ultra reset`: drop overrides
- `/ultra doctor`: diagnostics
- `/ultra help`: this help

### Installer
- `npx ultramod`: checks version, adds marketplace, installs
- `npx ultramod uninstall`: removes plugin
- `npx ultramod doctor`: diagnostics

### Quality
- `claude plugin validate` passes
- `claude plugin test` passes (terminal + desktop)
- TypeScript strict, noUncheckedIndexedAccess
- CI on pinned Claude Code version
