# podflow

AI-powered podcast digest CLI for music PR. Extracts guests, ideas, and interview insights from podcast libraries using Claude/OpenAI/Gemini/Ollama. Part of the Total Audio Promo agent-native suite: TAP (`totalaudiopromo.com`) is the flagship product, and Podflow shares the TAP UI architecture, design tokens (`@totalaudiopromo/ui`), and Studio Purple identity.

## Stack & Architecture

pnpm monorepo workspace containing:
- `.` (root CLI): TypeScript + ESM built with tsup, Node >= 20. Published on npm as `podflow`.
- `packages/ui`: Shared Total Audio Promo design system tokens (`tokens.css`), Tailwind preset (`tailwind-preset.cjs`), and React marketing + app primitives. Nothing in this repo imports it any more.
- `web/`: the podflow.cc one-page site (package name `web`), plain HTML in `web/index.html` built with Vite and deployed by Vercel from `main`. Run with `pnpm --filter web dev`. It must only describe what the CLI does today: no benchmarks, testimonials or hosted plan.

## Commands that matter

```bash
pnpm dev                      # run CLI directly via tsx
pnpm --filter web dev         # run the website
pnpm build                    # compile the CLI to dist/ via tsup
pnpm typecheck                # typecheck the root CLI only
pnpm test                     # vitest run
```

CLI commands (via `podflow <cmd>`):
- `init`: interactive setup wizard; writes `~/.podflow/config.json` (permissions 0600)
- `digest`: process new episodes (add `--dry-run` to preview, `--backfill` for all)
- `subs`: list subscriptions
- `stats`: cache statistics
- `schedule`: install/remove a macOS launchd weekly digest job with push notification
- `ui`: start the interactive local dashboard server (`--port`, default 3010; this is separate from the website in `web/`)
- `import <path>`: import podcast RSS feeds from an OPML file (needs `podflow init` first)
- `mcp`: start the MCP server (stdio); entry point is `src/cli.ts`, so agents connect via stdio

## Brand Identity & Design System

- **Brand Accent**: **Studio Purple** (`#A855F7` / `purple-500`) with TAP Mint Green (`#00F59B` / `emerald-400`) for high-relevance match scores and Warm Amber (`#F59E0B`) for extracted topic tags.
- **Container Width Standard**: `max-w-6xl` (1152px) for primary layout grids (Banner, Nav, Hero, Features, Pricing, Footer); `max-w-5xl` (1024px) for secondary focus sections (How It Works, Simulator, FAQ).

## Publish flow (npm)

Package is published as `podflow` (no scope). The pre-publish hook runs tests + build.
Use an automation token in `~/.npmrc` to bypass 2FA prompts in automated environments.

## House standards

Use `feat:`/`fix:` commit prefixes. No AI buzzwords or filler prose.

## Local preview links (Tailscale)

Any time you give me a link to something running on this computer (a preview, a review page, a dashboard), give me a Tailscale link, never localhost. I work across several computers and my phone. Publish it with tailscale serve, open the link yourself to check it works, then send it.

Keep this tailnet-only: use Tailscale Serve, never Funnel or another public tunnel. Check existing Serve routes before changing them; do not reset or overwrite unrelated services. Use the actual URL returned by Serve and verify the intended page opens there. If Tailscale, HTTPS setup, permissions or page verification is blocked, report that blocker rather than inventing a link or claiming success. Localhost is still fine as the internal proxy target, never as the link handed to Chris. The host and app must stay running, with both devices connected to the same tailnet.
