# Contributing to Env Badge

Thanks for helping! Issues and PRs in **English or Bahasa Indonesia** are both welcome.

## Quick start (about 2 minutes)

1. Fork and clone the repo.
2. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, and select the repo folder.
3. Edit a file, then click the ↻ reload icon on the Env Badge card and refresh your test tab.

There is no build step, no bundler and no dependencies. It is plain JavaScript and Manifest V3.

## Project layout

| File | What it does |
|---|---|
| `manifest.json` | Extension config (MV3) |
| `shared.js` | Pattern matching and storage helpers, used everywhere. **Start here.** |
| `content.js` | Draws the banner, border, title prefix and favicon on pages |
| `popup.html` / `popup.js` | Toolbar popup: one-click rule for the current site |
| `options.html` / `options.js` | Full rule editor, URL tester, import/export |
| `tests/` | Node tests for the pattern matcher |

## Before you open a PR

```bash
npm test          # pattern-matcher tests (Node 18+)
npm run check     # syntax check for every .js file
```

- If you change matching behaviour in `shared.js`, **add a test case** in `tests/matcher.test.js`.
- If you change something visible, attach a screenshot or GIF to the PR.
- Keep it dependency-free. Small and readable beats clever.
- One feature or fix per PR.

## Good first issues

Look for the [`good first issue`](../../labels/good%20first%20issue) label. Comment on the issue that you're taking it so nobody else duplicates the work.

## Releasing (maintainers)

1. Bump `version` in `manifest.json` and add an entry to `CHANGELOG.md`.
2. Commit, then tag with the same version: `git tag v1.1.0 && git push --tags`.
3. GitHub Actions runs the tests, checks that the tag matches the manifest, builds `env-badge-v1.1.0.zip`, and publishes a release.

## Code of Conduct

By participating you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).
