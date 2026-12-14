---
name: verify-podflow
description: Prove a podflow change works. Runs typecheck across every workspace, the vitest suite, the tsup build, then drives the built CLI (digest dry run against a local RSS feed, OPML import) and the MCP server over stdio against a throwaway HOME. Use after any change under src/, packages/ui or apps/web, and before opening a PR.
---

Facts about the repo (stack, commands, layout) are in `CLAUDE.md`. This is the order to run things in and what good output looks like. CI runs `typecheck`, `test`, `build` on Node 20 and 22 (`.github/workflows/ci.yml`).

## 1. Static checks

```bash
pnpm install --frozen-lockfile
pnpm -r --if-present typecheck   # root CLI, packages/ui, apps/web
pnpm test                        # vitest; 39 tests in src/ai/__tests__/extractor.test.ts
pnpm build                       # tsup to dist/, ends "Build success"
```

Trap: `pnpm typecheck` checks only the root `src/` (`tsconfig.json` includes `src`). A change in `packages/ui` or `apps/web` passes it untouched. Use the `-r` form above.

## 2. Web, only if you touched `apps/web` or `packages/ui`

```bash
pnpm --filter @podflow/web build   # next build; lists / and /dashboard/* as static
```

`web/` (the Vite site) has its own `prebuild` that builds `packages/ui` first: `pnpm --filter web build`. Not run in the check that wrote this skill.

## 3. Drive the CLI offline

Podflow reads and writes `$HOME/.podflow/`, so point `HOME` at a throwaway directory. Never run these against your real home, and never run `digest` without `--dry-run` (it calls the model provider and spends money).

```bash
export HOME=$(mktemp -d); mkdir -p "$HOME/.podflow" /tmp/pf-feed
# fixture feed: any RSS 2.0 file with a <title> and one <item>, served locally
(cd /tmp/pf-feed && python3 -m http.server 8765 >/dev/null 2>&1 &)
echo '{"provider":"anthropic","model":"x","outputPath":"/tmp/pf-feed/out.md","feeds":[]}' > "$HOME/.podflow/config.json"

node dist/cli.js --help                    # lists init, digest, subs, stats, ui, import, schedule, mcp
node dist/cli.js stats                     # fresh home: "No data yet. Run `podflow digest` to get started."
node dist/cli.js digest --dry-run --rss http://127.0.0.1:8765/feed.xml
```

Expected from the dry run: `1 RSS episodes found`, `prioritised 1 episodes`, `new 1 episodes`, an episode row ending `T3`, then `Dry run -- no API calls made`.

```bash
node dist/cli.js import feeds.opml         # OPML with xmlUrl outlines: "Imported 1 new RSS feeds (total: 1)", adds to config.json feeds
pkill -f "http.server 8765"
```

Without `config.json`, `digest` exits 1 with `No config found. Run `podflow init` first.` (check it with a fresh `HOME`). Without `--rss` or `feeds`, `digest` falls back to the Apple Podcasts SQLite database, which exists only on a Mac with Sync Library on. Do not treat its absence as a failure of your change.

## 4. Drive the MCP server

```bash
node ${CLAUDE_SKILL_DIR}/scripts/mcp-smoke.mjs   # run from the repo root, after pnpm build
```

It seeds a throwaway `HOME` with one cached episode, starts `node dist/cli.js mcp` over stdio, lists the tools and calls `search_episodes`, `get_guest` and `get_stats`. Expected:

```
tools: get_guest, get_ideas, get_stats, ingest_feed, list_follow_worthy, search_episodes
search_episodes: 1 hit
get_guest: { "name": "Ada Example", "role": "Founder", ...
get_stats: { "lastRun": "...", "stats": { "totalProcessed": 1, ... } }
```

The server's banner (`podflow MCP server v0.2.0 ...`) goes to stderr. The server must never write anything else to stdout, because stdout is the MCP wire: a stray `console.log` in `src/mcp/` or in code it imports breaks every client. If you add a tool, add a call for it to the script. The script deliberately skips `ingest_feed` (network and model spend). That tool is not run here.

## Not covered by this skill

Live extraction against a real provider key, `podflow ui`, `podflow schedule` (macOS launchd and notifications) and the cloud setup scripts in `scripts/setup/` (see `scripts/setup/README-cloud.md`).
