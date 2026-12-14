---
name: release-podflow
description: Cut a podflow release to npm. Bumps the version in the three places it lives, dates the CHANGELOG, runs the full verification, tags and publishes. Only runs when typed as /release-podflow.
disable-model-invocation: true
---

Publishing and tagging are irreversible, so every step below that touches npm or git remote is a hand-over point: show the diff and the dry-run output, then wait for the person who typed the command.

The procedure comes from the "Publish flow" section of `CLAUDE.md`, `CHANGELOG.md` and the shape of `package.json`. It has not been run end to end in the check that wrote this skill, because publishing is a side effect.

1. Start from an up to date `main` in a clean worktree. Product work lands through a PR, so make the version bump a PR of its own. Never push to `main`.
2. Choose the version (semver). Update all three places, which drift easily:
   - `package.json` `version`
   - `const VERSION` in `src/cli.ts`
   - `const VERSION` in `src/mcp/server.ts`
   Known drift at the time of writing: `CHANGELOG.md` already has a `0.3.0` entry while `package.json` and both constants say `0.2.0`. Decide whether 0.3.0 is the release being cut before bumping.
3. In `CHANGELOG.md`, make sure the entry for this version has today's date (format `YYYY-MM-DD`, Keep a Changelog headings).
4. Run the `verify-podflow` skill in full. All of it must pass.
5. Check the tarball contents: `npm pack --dry-run`. `files` in `package.json` allows only `dist`, `README.md`, `LICENSE`. Confirm `dist/cli.js` is present and no `.env` or config file is listed.
6. Confirm `node dist/cli.js --version` prints the new version.
7. Merge the version PR, then tag the merge commit `vX.Y.Z` (only `v0.1.0` exists today).
8. Publish: `npm publish`. The package is unscoped (`podflow`). `CLAUDE.md` says a pre-publish hook runs tests and build, but `package.json` has no `prepublishOnly` script at the time of writing, so step 4 is the only gate. Publishing needs an npm automation token in `~/.npmrc` to skip the 2FA prompt. Do not read or print that file.
9. After publish, `.mcp.json` launches the server through `npx -y podflow mcp`, so a broken release breaks every agent session that uses it. Check from a fresh directory: `npx -y podflow@X.Y.Z --version`.
