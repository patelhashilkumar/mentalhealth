import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { prune, type Circle } from '../lib/circle.ts';
import type { Store } from './store.ts';

/** Keeps each group in its own file on this computer. For trying things out, never for hosting: their disks are wiped. */
function folder() {
  return process.env.MINDWELL_DATA ?? path.join(process.cwd(), '.data');
}

const file = (id: string) => {
  if (!/^[0-9a-f]{12}$/.test(id)) throw new Error('Bad group id');
  return path.join(folder(), `${id}.json`);
};

// One queue per group, shared across Next's separately loaded routes, so two
// people answering at the same moment cannot overwrite each other.
const queues: Map<string, Promise<unknown>> = ((globalThis as { __mindwellQueues?: Map<string, Promise<unknown>> }).__mindwellQueues ??= new Map());

function inTurn<T>(id: string, work: () => Promise<T>): Promise<T> {
  const next = (queues.get(id) ?? Promise.resolve()).then(work, work);
  const settled = next.catch(() => undefined);
  queues.set(id, settled);
  void settled.then(() => { if (queues.get(id) === settled) queues.delete(id); });
  return next;
}

async function read(id: string): Promise<Circle | null> {
  try {
    return JSON.parse(await readFile(file(id), 'utf8')) as Circle;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw e;
  }
}

async function save(c: Circle) {
  await mkdir(folder(), { recursive: true });
  // Write beside, then swap, so a crash never leaves half a file.
  const temp = `${file(c.id)}.${process.pid}.tmp`;
  await writeFile(temp, JSON.stringify(c), { mode: 0o600 });
  for (let tries = 0; ; tries++) {
    try {
      return await rename(temp, file(c.id));
    } catch (e) {
      // Windows refuses the swap while another request is still reading the file.
      if (tries > 20 || !['EPERM', 'EBUSY', 'EACCES'].includes((e as NodeJS.ErrnoException).code ?? '')) throw e;
      await new Promise(r => setTimeout(r, 15));
    }
  }
}

const create = (c: Circle) => inTurn(c.id, () => save(c));

/** Loads, changes and saves in one turn. Nothing is saved if the change throws. */
function update<T>(id: string, change: (c: Circle) => T): Promise<T | null> {
  return inTurn(id, async () => {
    const c = await read(id);
    if (!c) return null;
    const result = change(c);
    prune(c, Date.now());
    await save(c);
    return result;
  });
}

const erase = (id: string) => inTurn(id, () => rm(file(id), { force: true }));

async function all(): Promise<string[]> {
  const names = await readdir(folder()).catch(() => []);
  return names.flatMap(n => /^([0-9a-f]{12})\.json$/.exec(n)?.[1] ?? []);
}

const setting = <T>(name: string, make: () => T) => inTurn(`setting:${name}`, async () => {
  const path_ = path.join(folder(), `setting-${name}.json`);
  try {
    return JSON.parse(await readFile(path_, 'utf8')) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
    const value = make();
    await mkdir(folder(), { recursive: true });
    await writeFile(path_, JSON.stringify(value), { mode: 0o600 });
    return value;
  }
});

export const files: Store = { create, read, update, erase, all, setting };
