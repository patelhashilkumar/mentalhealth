import { prune, type Circle } from '../lib/circle.ts';
import { nextWake } from '../lib/hello.ts';

/** The part of Cloudflare D1 used here, so tests can run the same SQL on plain SQLite. */
type Statement = { bind(...v: unknown[]): Statement; first<T>(): Promise<T | null>; run(): Promise<{ meta: { changes: number } }>; all<T>(): Promise<{ results: T[] }> };
export type Database = { prepare(sql: string): Statement };

export type Store = {
  create(c: Circle): Promise<void>;
  read(id: string): Promise<Circle | null>;
  /** Loads, changes and saves as one step. Saves nothing if the change throws. Null when there is no such group. */
  update<T>(id: string, change: (c: Circle) => T): Promise<T | null>;
  erase(id: string): Promise<void>;
  /** Groups that need looking at by now. */
  due(now: number): Promise<string[]>;
  /** A value made once and then kept, such as the keys that sign notifications. */
  setting<T>(name: string, make: () => T): Promise<T>;
};

const TRIES = 25;

function checked(id: string) {
  if (!/^[0-9a-f]{12}$/.test(id)) throw new Error('Bad group id');
  return id;
}

export const d1Store = (db: Database): Store => ({
  async create(c) {
    await db.prepare('INSERT INTO circles (id, data, wake) VALUES (?, ?, ?)').bind(checked(c.id), JSON.stringify(c), nextWake(c, Date.now())).run();
  },
  async read(id) {
    const row = await db.prepare('SELECT data FROM circles WHERE id = ?').bind(checked(id)).first<{ data: string }>();
    return row && (JSON.parse(row.data) as Circle);
  },
  async update(id, change) {
    for (let tries = 0; tries < TRIES; tries++) {
      const row = await db.prepare('SELECT data, version FROM circles WHERE id = ?').bind(checked(id)).first<{ data: string; version: number }>();
      if (!row) return null;
      const c = JSON.parse(row.data) as Circle;
      const result = change(c);
      const now = Date.now();
      prune(c, now);
      const saved = await db.prepare('UPDATE circles SET data = ?, wake = ?, version = version + 1 WHERE id = ? AND version = ?')
        .bind(JSON.stringify(c), nextWake(c, now), id, row.version).run();
      if (saved.meta.changes === 1) return result;
      // Somebody else saved first. Take their version and try again.
      await new Promise(r => setTimeout(r, Math.random() * 30 * (tries + 1)));
    }
    throw new Error('Too many people changed this group at once');
  },
  async erase(id) {
    await db.prepare('DELETE FROM circles WHERE id = ?').bind(checked(id)).run();
  },
  async due(now) {
    return (await db.prepare('SELECT id FROM circles WHERE wake <= ? ORDER BY wake LIMIT 100').bind(now).all<{ id: string }>()).results.map(r => r.id);
  },
  async setting<T>(name: string, make: () => T) {
    const read = () => db.prepare('SELECT value FROM settings WHERE name = ?').bind(name).first<{ value: string }>();
    let row = await read();
    if (!row) {
      await db.prepare('INSERT INTO settings (name, value) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(name, JSON.stringify(make())).run();
      row = await read();
    }
    return JSON.parse(row!.value) as T;
  },
});

let current: Store | undefined;
export const useStore = (s: Store) => { current = s; };

export async function store(): Promise<Store> {
  return (current ??= d1Store((await import('cloudflare:workers')).env.DB));
}
