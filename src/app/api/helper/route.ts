import { z } from 'zod';
import { GLADS, Problem, WHENS, answer, helperView, join, pressLink, sayGlad, type Circle } from '@/lib/circle';
import { respond } from '@/server/http';
import { matches, splitKey } from '@/server/keys';
import { read, update } from '@/server/store';

const Change = z.discriminatedUnion('do', [
  z.object({ do: z.literal('join'), yes: z.boolean() }),
  z.object({ do: z.literal('answer'), yes: z.boolean(), when: z.enum(WHENS).optional(), how: z.enum(['going', 'calling']).optional() }),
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
  const { circle, who } = open(req);
  const c = await read(circle);
  const id = who(c);
  if (!c || id === null) throw new Problem(GONE, 404);
  if (id === '') return { choose: c.people.filter(p => p.status === 'in').map(({ id, name, color }) => ({ id, name, color })), owner: c.name, circle: c.id };
  return helperView(c, id, Date.now());
});

export const POST = (req: Request) => respond(async () => {
  const { circle, personal, who } = open(req);
  const change = Change.parse(await req.json());
  if (change.do === 'join' && !personal) throw new Problem('Use your own link to change that.', 403);
  const now = Date.now();
  const view = await update(circle, c => {
    const id = who(c);
    if (!id) throw new Problem(GONE, 404);
    if (change.do === 'join') join(c, id, change.yes);
    else if (change.do === 'glad') sayGlad(c, id, GLADS[change.line], now);
    else answer(c, id, { yes: change.yes, ...(change.when && { when: change.when }), ...(change.how && { how: change.how }) }, now);
    return helperView(c, id, now);
  });
  if (!view) throw new Problem(GONE, 404);
  return view;
});
