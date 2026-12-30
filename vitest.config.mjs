import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// Convex dá pri importe .wasm hotový WebAssembly.Module, tu to isté spraví tento malý doplnok.
const wasm = { name: 'wasm', enforce: 'pre', load(id) { if (id.endsWith('.wasm')) return `export default new WebAssembly.Module(Uint8Array.from(atob("${readFileSync(id).toString('base64')}"), (c) => c.charCodeAt(0)));`; } };
export default defineConfig({ plugins: [wasm], test: { environment: 'edge-runtime', include: ['tests/*.test.mjs'], server: { deps: { inline: true } } } });
