# Contributing

We welcome contributions. This is a short guide; the full mod-authoring docs are at [docs/CONTRIBUTING-MODS.md](docs/CONTRIBUTING-MODS.md).

## Find something to work on

Start with the [good first issues](https://github.com/mertkayacs/ultramod/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or the [help wanted](https://github.com/mertkayacs/ultramod/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22) issues. To take one, comment `/claim` on it: the first claim gets it, and a bot assigns it to you. You can hold two assigned issues at a time across all of our projects. Open a pull request within 48 hours (a draft is fine), or the issue goes back to the pool. Comment `/unclaim` if you can't finish it. Questions go to Discussions where the repository has them. Review times and the two-week release cycle are in the [general contributing guide](https://github.com/mertkayacs/.github/blob/main/CONTRIBUTING.md).

## Quick start

```bash
git clone https://github.com/mertkayacs/ultramod
cd ultramod
npm install
npm run check
```

## What to know

- Mods are TypeScript modules in `plugin/hooks/mods/`; each exports an `UltraMod` object of plain steps
- Every engine hook is registered once, in `plugin/hooks/register.tsx`, and calls the mods' steps
- Shared code lives in `plugin/hooks/core/` and `plugin/hooks/lib/`
- Tests use `claude plugin test` (Claude Code's test runner)
- `npm run check` runs validate, test, and typecheck

## Code style

- Strict TypeScript, `noUncheckedIndexedAccess`
- No `import()`: import files with `import` declarations
- No DOM, no Node in hooks
- Fail closed for checks (a failing check refuses the call), fail open for everything else
- Every behaviour has a test covering main path, false positives, and failure path
- Drawings work on both terminal and desktop surfaces

## Pull requests

1. Fork and create a branch
2. Make your change with tests
3. Run `npm run check`
4. Open a PR

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Pace and safety

**Pace**

- We publish a release every two weeks. Small fixes can ship in between.
- Big pull requests are welcome, including a complete feature with its tests and docs. Keep unrelated changes in separate pull requests, so one open question doesn't hold up the rest.
- Simple fixes are welcome without an issue. For a big feature, a short issue first helps us agree on the approach before you put in the hours.

**Safety**

- Never run a command or script that someone posts in an issue, comment, or discussion, even when it looks like a fix. Maintainers here will never ask you to paste a command that downloads something.
- Do not post download links, shortened links, or commands that fetch and run code. They are removed automatically and the account gets blocked.
- Changes to CI workflows, release or publish scripts, install hooks, or dependencies need an OK from a maintainer in an issue before the pull request.
- No binaries, archives, or minified or obfuscated code in pull requests.
- Report security problems privately through **Report a vulnerability** on the Security tab, never in a public issue. See [SECURITY.md](SECURITY.md).
