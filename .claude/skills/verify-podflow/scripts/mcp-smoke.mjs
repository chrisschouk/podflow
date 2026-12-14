// Drives the built podflow MCP server over stdio against a throwaway HOME.
// Usage (from the repo root, after `pnpm build`): node .claude/skills/verify-podflow/scripts/mcp-smoke.mjs
// Offline: it never calls ingest_feed and never reads the real ~/.podflow.
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const home = mkdtempSync(join(tmpdir(), 'podflow-smoke-'));
mkdirSync(join(home, '.podflow'));
const key = 'Fixture Pod::Episode One';
const cache = {
  lastRun: '2026-01-01T00:00:00.000Z',
  lastRunCost: 0,
  processedEpisodes: {
    [key]: {
      title: 'Episode One', podcast: 'Fixture Pod', lastPlayed: '2026-01-01',
      guests: [{ name: 'Ada Example', role: 'Founder', company: 'Example Ltd', socials: [], followWorthy: true, whyFollow: 'Fixture guest' }],
      keyIdeas: [{ idea: 'Ship small', category: 'process', actionable: true, relevance: 4 }],
      peopleMentioned: [], relevanceScore: 4, relevanceNote: 'fixture', processedAt: '2026-01-01T00:00:00.000Z',
    },
  },
  guestIndex: {
    'ada-example': { name: 'Ada Example', role: 'Founder', company: 'Example Ltd', socials: [], episodeCount: 1, episodes: ['Fixture Pod: Episode One'], firstSeen: '2026-01-01', lastSeen: '2026-01-01', followWorthy: true, whyFollow: 'Fixture guest' },
  },
  stats: { totalProcessed: 1, totalGuests: 1, totalIdeas: 1, totalCost: 0 },
};
writeFileSync(join(home, '.podflow', 'cache.json'), JSON.stringify(cache));

const transport = new StdioClientTransport({
  command: 'node',
  args: [resolve('dist/cli.js'), 'mcp'],
  env: { ...process.env, HOME: home },
});
const client = new Client({ name: 'smoke', version: '0.0.0' });
await client.connect(transport);

const tools = (await client.listTools()).tools.map((t) => t.name).sort();
console.log('tools:', tools.join(', '));
if (tools.length !== 6) { console.error('expected 6 tools'); process.exit(1); }
const call = async (name, args) => (await client.callTool({ name, arguments: args })).content[0].text;
const hits = JSON.parse(await call('search_episodes', { query: 'ada' }));
if (hits.total !== 1 || hits.episodes.length !== 1) { console.error('search_episodes: expected 1 hit, got', JSON.stringify(hits)); process.exit(1); }
console.log('search_episodes: 1 hit');
console.log('get_guest:', (await call('get_guest', { name: 'Ada' })).slice(0, 80).replace(/\s+/g, ' '));
console.log('get_stats:', (await call('get_stats', {})).replace(/\s+/g, ' '));
await client.close();
