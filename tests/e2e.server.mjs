// Náhradná databáza na skúšanie rebríčka v prehliadači: skutočné funkcie z convex/ nad pamäťou, rovnaké HTTP rozhranie.
// Spustenie: E2E=1 npx vitest run tests/e2e.server.mjs --config vitest.e2e.config.mjs
import http from 'node:http';
import { convexToJson, jsonToConvex } from 'convex/values';
import { makeFunctionReference } from 'convex/server';
import { test } from 'vitest';
import { setup } from './setup.mjs';

test('server', async () => {
  const t = setup(), mails = [], real = globalThis.fetch;
  globalThis.fetch = async (u, o) => String(u).includes('resend.com') ? (mails.push(JSON.parse(o.body)), new Response('{}')) : real(u, o);
  const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Content-Type': 'application/json' };
  let chain = Promise.resolve();
  http.createServer((req, res) => {
    let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => {
      if (req.method === 'OPTIONS') { res.writeHead(204, H); return res.end(); }
      if (req.url === '/mails') { res.writeHead(200, H); return res.end(JSON.stringify(mails)); }
      chain = chain.then(async () => {
        const kind = req.url.split('/').pop(), { path, args } = JSON.parse(b), tok = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
        const who = tok ? t.withIdentity({ subject: JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')).sub }) : t;
        try { const v = await who[kind](makeFunctionReference(path), jsonToConvex(args[0])); res.writeHead(200, H); res.end(JSON.stringify({ status: 'success', value: convexToJson(v ?? null), logLines: [] })); }
        catch (e) { console.log(path, e.message); res.writeHead(560, H); res.end(JSON.stringify({ status: 'error', errorMessage: e.message, logLines: [] })); }
      });
    });
  }).listen(3999, '127.0.0.1');
  await new Promise((r) => setTimeout(r, 18e5));
}, 19e5);
