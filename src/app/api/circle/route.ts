import { z } from 'zod';
import { after } from 'next/server';
import { LEVELS, Problem, addPerson, addPush, changeJob, endPress, ownerView, raisePress, removePerson, startPress, type Circle } from '@/lib/circle';
import { respond } from '@/server/http';
import { limit } from '@/server/limit';
import { matches, newId, newSecret, scramble, splitKey } from '@/server/keys';
import { subscription } from '@/server/shapes';
import { tellHelpers } from '@/server/notify';
import { store } from '@/server/store';

const name = z.string().trim().min(1).max(30);
const line = z.string().trim().max(200);
const job = z.object({ title: line.min(1), coming: line.min(1), how: line, say: line, avoid: line });
const level = z.enum(LEVELS);

const Change = z.discriminatedUnion('do', [
  z.object({ do: z.literal('add'), name, job }),
  z.object({ do: z.literal('job'), id: z.string(), job }),
  z.object({ do: z.literal('remove'), id: z.string() }),
  z.object({ do: z.literal('press'), level, practice: z.boolean().optional() }),
  z.object({ do: z.literal('raise'), level }),
  z.object({ do: z.literal('end') }),
  z.object({ do: z.literal('push'), subscription }),
]);

const GONE = 'This group isn\u2019t here any more.';

function key(req: Request): [string, string] {
  const parts = splitKey(req.headers.get('x-key'), 1);
  if (!parts) throw new Problem(GONE, 404);
  return [parts[0], parts[1]];
}

function check(c: Circle | null, secret: string): asserts c is Circle {
  if (!c || !matches(secret, c.keyHash)) throw new Problem(GONE, 404);
}

export const POST = (req: Request) => respond(async () => {
  await limit(req, 'new');
  const body = z.object({ name }).parse(await req.json());
  const id = newId();
  const secret = newSecret();
  await (await store()).create({ id, keyHash: scramble(secret), name: body.name, people: [], presses: [], glads: [] });
  return { key: `${id}.${secret}` };
});

export const GET = (req: Request) => respond(async () => {
  await limit(req, 'any');
  const [id, secret] = key(req);
  const c = await (await store()).read(id);
  check(c, secret);
  // While the owner watches, this is also what brings in the next person on time.
  after(() => tellHelpers(id));
  return ownerView(c, Date.now());
});

export const PATCH = (req: Request) => respond(async () => {
  await limit(req, 'any');
  const [id, secret] = key(req);
  const change = Change.parse(await req.json());
  const now = Date.now();
  const result = await (await store()).update(id, c => {
    check(c, secret);
    const made: { code?: string; id?: string; token?: string } = {};
    switch (change.do) {
      case 'add': {
        const s = newSecret();
        made.id = newId();
        made.code = `${id}.${made.id}.${s}`;
        addPerson(c, { id: made.id, codeHash: scramble(s), name: change.name, job: change.job });
        break;
      }
      case 'job': changeJob(c, change.id, change.job); break;
      case 'remove': removePerson(c, change.id); break;
      case 'press': {
        const s = newSecret();
        const pressId = newId();
        made.token = `${id}.${pressId}.${s}`;
        startPress(c, { id: pressId, tokenHash: scramble(s), level: change.level, ...(change.practice && { practice: true }) }, now);
        break;
      }
      case 'raise': raisePress(c, change.level, now); break;
      case 'end': endPress(c, now); break;
      case 'push': addPush(c, null, change.subscription); break;
    }
    return { ...made, view: ownerView(c, now) };
  });
  if (!result) throw new Problem(GONE, 404);
  if (change.do === 'press' || change.do === 'raise') after(() => tellHelpers(id));
  return result;
});

export const DELETE = (req: Request) => respond(async () => {
  await limit(req, 'any');
  const [id, secret] = key(req);
  const s = await store();
  check(await s.read(id), secret);
  await s.erase(id);
  return { ok: true };
});
