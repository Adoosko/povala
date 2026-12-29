// Úložisko rodinných skupín. Na Verceli je to Upstash Redis cez REST, pri vývoji pamäť procesu.
// V produkcii bez databázy vracia null a rebríček sa v hre vôbec neukáže.
export interface Kv {
  hgetall(key: string): Promise<Record<string, string>>;
  hget(key: string, field: string): Promise<string | null>;
  hset(key: string, field: string, value: string): Promise<void>;
  /** Zapíše len vtedy, keď pole ešte nie je. Vráti, či zapísalo. */
  hsetnx(key: string, field: string, value: string): Promise<boolean>;
  hdel(key: string, ...fields: string[]): Promise<void>;
  expire(key: string, seconds: number): Promise<void>;
  /** Zvýši počítadlo a pri prvom použití mu nastaví platnosť. */
  hit(key: string, seconds: number): Promise<number>;
}

class Upstash implements Kv {
  constructor(private url: string, private token: string) {}
  private async run<T>(...commands: (string | number)[][]): Promise<T[]> {
    const res = await fetch(`${this.url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(commands),
    });
    if (!res.ok) throw new Error(`Upstash ${res.status}`);
    const out = (await res.json()) as { result?: T; error?: string }[];
    return out.map((r) => { if (r.error) throw new Error(`Upstash: ${r.error}`); return r.result as T; });
  }
  async hgetall(key: string) {
    const [flat] = await this.run<string[] | Record<string, string> | null>(['HGETALL', key]);
    if (flat && !Array.isArray(flat)) return flat;
    const o: Record<string, string> = {};
    for (let i = 0; i < (flat?.length ?? 0); i += 2) o[flat![i]] = flat![i + 1];
    return o;
  }
  async hget(key: string, field: string) { return (await this.run<string | null>(['HGET', key, field]))[0]; }
  async hset(key: string, field: string, value: string) { await this.run(['HSET', key, field, value]); }
  async hsetnx(key: string, field: string, value: string) { return (await this.run<number>(['HSETNX', key, field, value]))[0] === 1; }
  async hdel(key: string, ...fields: string[]) { await this.run(['HDEL', key, ...fields]); }
  async expire(key: string, seconds: number) { await this.run(['EXPIRE', key, seconds]); }
  async hit(key: string, seconds: number) { return (await this.run<number>(['INCR', key], ['EXPIRE', key, seconds, 'NX']))[0]; }
}

class Memory implements Kv {
  private data = new Map<string, { h: Record<string, string>; till: number }>();
  private at(key: string, make = false) {
    let e = this.data.get(key);
    if (e && e.till < Date.now()) { this.data.delete(key); e = undefined; }
    if (!e && make) this.data.set(key, (e = { h: Object.create(null), till: Infinity }));
    return e;
  }
  async hgetall(key: string) { return { ...this.at(key)?.h }; }
  async hget(key: string, field: string) { return this.at(key)?.h[field] ?? null; }
  async hset(key: string, field: string, value: string) { this.at(key, true)!.h[field] = value; }
  async hsetnx(key: string, field: string, value: string) { const h = this.at(key, true)!.h; if (field in h) return false; h[field] = value; return true; }
  async hdel(key: string, ...fields: string[]) { const e = this.at(key); if (e) for (const f of fields) delete e.h[f]; }
  async expire(key: string, seconds: number) { const e = this.at(key); if (e) e.till = Date.now() + seconds * 1000; }
  async hit(key: string, seconds: number) {
    const e = this.at(key, true)!; const n = Number(e.h.n ?? 0) + 1; e.h.n = String(n);
    if (e.till === Infinity) e.till = Date.now() + seconds * 1000;
    return n;
  }
}

const g = globalThis as { __povalaKv?: Kv };
export function kv(): Kv | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return (g.__povalaKv ??= new Upstash(url, token));
  if (process.env.NODE_ENV !== 'production' || process.env.POVALA_STORE === 'memory') return (g.__povalaKv ??= new Memory());
  return null;
}
