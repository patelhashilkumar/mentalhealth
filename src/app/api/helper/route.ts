import { z } from 'zod';
import { after } from 'next/server';
import { GLADS, Problem, WHENS, addPush, answer, helperView, join, pressLink, sayGlad, setCare, takeJob, type Circle } from '@/lib/circle';
import { respond } from '@/server/http';
import { limit } from '@/server/limit';
import { matches, splitKey } from '@/server/keys';
import { helloDone } from '@/lib/hello';
import { tellHelpers, tellOwner } from '@/server/notify';
import { subscription } from '@/server/shapes';
import { store } from '@/server/store';

const hour = z.number().int().min(0).max(23);
const zone = z.string().max(60).refine(name => {
  try { new Intl.DateTimeFormat('en', { timeZone: name }); return true; } catch { return false; }
});

const Change = z.discriminatedUnion('do', [
  z.object({ do: z.literal('join'), yes: z.boolean() }),
  z.object({ do: z.literal('answer'), yes: z.boolean(), when: z.enum(WHENS).optional(), how: z.enum(['going', 'calling']).optional() }),
  z.object({ do: z.literal('take'), from: z.string().max(40) }),
  z.object({ do: z.literal('hello') }),
  z.object({ do: z.literal('how') }),
  z.object({ do: z.literal('push'), subscription }),
  z.object({
    do: z.literal('care'),
    limit: z.number().int().min(1).max(30).nullable(),
    quiet: z.object({ from: hour, to: hour, zone }).refine(q => q.from !== q.to).nullable(),
    restDays: z.union([z.literal(7), z.literal(30)]).nullable(),
  }),
  z.object({ do: z.literal('glad'), line: z.number().int().min(0).max(GLADS.length - 1) }),
]);

const GONE = 'This link isn\u2019t in use any more.';

/**
 * Two ways in: a personal link (x-code), or the link sent to everybody on a bad
 * day (x-press) plus the name they tapped. The second cannot change who is in the group.
 */
function open(req: Request) {
  const code = splitKey(req.headers.get('x-code'), 2);
  if (code) {
    const [circle, person, secret] = code;
    return { circle, personal: true, who: (c: Circle | null) => (c?.people.some(p => p.id === person && matches(secret, p.codeHash)) ? person : null) };
  }
  const press = splitKey(req.headers.get('x-press'), 2);
  if (press) {
    const [circle, id, secret] = press;
    const chosen = req.headers.get('x-person');
    return {
      circle,
      personal: false,
      who: (c: Circle | null) => {
        const p = c?.presses.find(x => x.id === id);
        if (!c || !p || !matches(secret, p.tokenHash)) return null;
        const link = pressLink(c, id, chosen, Date.now());
        return link === 'ok' ? chosen : link === 'choose' ? '' : null;
      },
    };
  }
  throw new Problem(GONE, 404);
}

export const GET = (req: Request) => respond(async () => {
  await limit(req, 'any');
  const { circle, who } = open(req);
  const c = await (await store()).read(circle);
  const id = who(c);
  if (!c || id === null) throw new Problem(GONE, 404);
  if (id === '') return { choose: c.people.filter(p => p.status === 'in').map(({ id, name, color }) => ({ id, name, color })), owner: c.name, circle: c.id };
  return helperView(c, id, Date.now());
});

export const POST = (req: Request) => respond(async () => {
  await limit(req, 'any');
  const { circle, personal, who } = open(req);
  const change = Change.parse(await req.json());
  if (!personal && !['answer', 'take', 'glad'].includes(change.do)) throw new Problem('Use your own link to change that.', 403);
  const now = Date.now();
  let yes: string | null = null;
  const view = await (await store()).update(circle, c => {
    yes = null;
    const id = who(c);
    if (!id) throw new Problem(GONE, 404);
    const me = c.people.find(p => p.id === id);
    if (!me) throw new Problem(GONE, 404);
    if (change.do === 'join') join(c, id, change.yes);
    else if (change.do === 'glad') sayGlad(c, id, GLADS[change.line], now);
    else if (change.do === 'take') takeJob(c, id, change.from, now);
    else if (change.do === 'hello') helloDone(c, me, now);
    else if (change.do === 'how') me.hello = { ...me.hello, how: now };
    else if (change.do === 'push') addPush(c, id, change.subscription);
    else if (change.do === 'care') setCare(c, id, { limit: change.limit, quiet: change.quiet, restUntil: change.restDays ? now + change.restDays * 86_400_000 : null });
    else {
      // Ring the owner's phone for the first yes only, not when somebody adds a time.
      if (change.yes && (!c.presses[0]?.answers[id]?.yes || c.presses[0].answers[id].before)) yes = me.name;
      answer(c, id, { yes: change.yes, ...(change.when && { when: change.when }), ...(change.how && { how: change.how }) }, now);
    }
    return helperView(c, id, now);
  });
  if (!view) throw new Problem(GONE, 404);
  after(async () => {
    if (yes) await tellOwner(circle, yes);
    if (change.do === 'answer' && !change.yes) await tellHelpers(circle);
  });
  return view;
});
