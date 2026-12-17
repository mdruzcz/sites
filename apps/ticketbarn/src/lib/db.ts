import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * One tiny SQL interface over two drivers:
 *  - DATABASE_URL set  -> postgres.js (Supabase Postgres in production)
 *  - otherwise         -> PGlite, a real Postgres running in-process, saved to .data/pg
 * The same schema.sql and the same queries run on both.
 */
export type Row = Record<string, unknown>;
export interface Sql {
  <T = Row>(text: string, params?: unknown[]): Promise<T[]>;
}
export interface Db {
  q: Sql;
  tx<T>(fn: (q: Sql) => Promise<T>): Promise<T>;
}

const g = globalThis as unknown as { __tbDb?: Promise<Db> };

async function open(): Promise<Db> {
  // Read lazily: on Vercel the schema is applied ahead of time and the file is not needed.
  const schema = () => fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
  let db: Db;

  if (process.env.DATABASE_URL) {
    const postgres = (await import("postgres")).default;
    // prepare:false for the Supabase transaction pooler; few connections per serverless instance.
    // Match PGlite's behaviour so the same queries work in both places:
    // - json/jsonb: the app passes JSON text (JSON.stringify), which must not be encoded a second time;
    // - int8 (count(*), sums): returned as a number, not a string.
    const types = {
      json: { to: 114, from: [114, 3802], serialize: (x: unknown) => (typeof x === "string" ? x : JSON.stringify(x)), parse: (x: string) => JSON.parse(x) },
      int8: { to: 20, from: [20], serialize: (x: unknown) => String(x), parse: (x: string) => { const n = Number(x); return Number.isSafeInteger(n) ? n : x; } },
    };
    const sql = postgres(process.env.DATABASE_URL, { max: process.env.VERCEL ? 2 : 5, idle_timeout: 20, prepare: false, onnotice: () => {}, types: types as never });
    db = {
      q: (text, params = []) => sql.unsafe(text, params as never[]) as unknown as Promise<never[]>,
      tx: (fn) =>
        sql.begin((t) => fn((text, params = []) => t.unsafe(text, params as never[]) as unknown as Promise<never[]>)) as Promise<never>,
    };
    if (process.env.TICKETBARN_AUTO_MIGRATE === "1") await sql.unsafe(schema());
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const dir = path.join(process.cwd(), ".data", "pg");
    fs.mkdirSync(dir, { recursive: true });
    const pg = new PGlite(dir);
    await pg.exec(schema());
    db = {
      q: async (text, params = []) => (await pg.query(text, params as never[])).rows as never[],
      tx: (fn) => pg.transaction((t) => fn(async (text, params = []) => (await t.query(text, params as never[])).rows as never[])) as Promise<never>,
    };
    const { seedIfEmpty } = await import("./seed");
    await seedIfEmpty(db);
  }
  // A hosted test database can be filled with the same demo data, once, from a machine that has the photos.
  if (process.env.DATABASE_URL && process.env.TICKETBARN_SEED_DEMO === "1") {
    const { seedIfEmpty } = await import("./seed");
    await seedIfEmpty(db);
  }
  return db;
}

export function getDb(): Promise<Db> {
  if (!g.__tbDb) g.__tbDb = open().catch((e) => { g.__tbDb = undefined; throw e; });
  return g.__tbDb;
}

export async function q<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await getDb()).q<T>(text, params);
}
export async function q1<T = Row>(text: string, params: unknown[] = []): Promise<T | null> {
  return (await q<T>(text, params))[0] ?? null;
}
