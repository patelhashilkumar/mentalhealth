import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { prune, type Circle } from '../lib/circle.ts';

/**
 * Keeps each group in its own file on this computer. Hosting services wipe their
 * disks, so this refuses to run there: losing someone's people without warning
 * is worse than an error. Going online needs a Firestore version of these four functions.
 */
function folder() {
  if (process.env.K_SERVICE || process.env.VERCEL) throw new Error('File storage cannot be used on a hosting service. Connect a database first.');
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

export async function read(id: string): Promise<Circle | null> {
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

export const create = (c: Circle) => inTurn(c.id, () => save(c));

/** Loads, changes and saves in one turn. Nothing is saved if the change throws. */
export function update<T>(id: string, change: (c: Circle) => T): Promise<T | null> {
  return inTurn(id, async () => {
    const c = await read(id);
    if (!c) return null;
    const result = change(c);
    prune(c, Date.now());
    await save(c);
    return result;
  });
}

export const erase = (id: string) => inTurn(id, () => rm(file(id), { force: true }));
