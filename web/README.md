# Podflow website

The one-page site at [podflow.cc](https://podflow.cc). Everything is in `index.html`; `public/` holds the favicon, `robots.txt` and `sitemap.xml`.

```bash
pnpm --filter web dev
pnpm --filter web build
```

Vercel deploys it from `main`. Addresses from the old site redirect to the home page in `vercel.json`.

Only describe what the CLI does today. Podflow reads show notes and Apple's transcript preview; it does not process audio.
