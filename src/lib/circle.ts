import { askHowTheyAre, helloDue } from './hello.ts';
import type { Job } from './jobs.ts';

export const COLORS = ['gold', 'sky', 'lilac', 'mint', 'coral'] as const;
export type Color = (typeof COLORS)[number];

export const LEVELS = ['heavy', 'bad', 'now'] as const;
export type Level = (typeof LEVELS)[number];

export const WHENS = ['now', 'soon', 'later'] as const;
export type When = (typeof WHENS)[number];

export const GLADS = ['Glad you asked. Always ask.', 'I wanted to be there. Ask me again.', 'You were never a bother.'];

/** What a helper has asked for, so helping stays possible. None of it applies to Come now. */
export type Care = {
  /** Times in 30 days they are happy to be asked. */
  limit: number | null;
  /** Hours of the day, in their own time zone, when they are not asked. */
  quiet: { from: number; to: number; zone: string } | null;
  restUntil: number | null;
};

export type Subscription = { endpoint: string; keys: { p256dh: string; auth: string } };

export type Person = {
  id: string;
  codeHash: string;
  name: string;
  color: Color;
  job: Job;
  status: 'invited' | 'in' | 'declined';
  care?: Care;
  push?: Subscription[];
  /** The last hello they sent, the last one they were nudged about, and when we last asked how they are. */
  hello?: { done?: number; nudged?: number; how?: number };
};

export type Answer = {
  yes: boolean;
  when?: When;
  how?: 'going' | 'calling';
  /** Said before things got worse. They are asked again, but stay lit for the owner. */
  before?: true;
  /** People whose jobs they picked up as well. */
  extra?: string[];
};

export type Press = {
  id: string;
  tokenHash: string;
  level: Level;
  at: number;
  /** When it was last raised, so waiting is counted from then. */
  asked: number;
  ended?: number;
  practice?: boolean;
  /** Who to ask first, and who was resting when it began. Missing on days from before this existed. */
  order?: string[];
  resting?: string[];
  /** Who has already had a notification for this round. */
  notified?: string[];
  answers: Record<string, Answer>;
};

export type Circle = {
  id: string;
  keyHash: string;
  name: string;
  people: Person[];
  presses: Press[];
  push?: Subscription[];
  /** When the latest real bad day began. Kept after the day itself is deleted, to time the hellos. */
  since?: number;
  /** When people were added, to stop invitations being used to pester. */
  added?: number[];
  /** Newest first. */
  glads: { personId: string; pressId: string; text: string; at: number }[];
};

/** Something the person asked for that cannot be done. The message is shown to them. */
export class Problem extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

const DAY = 86_400_000;
export const KEEP_PRESSES = 30 * DAY;
export const MAX_PEOPLE = COLORS.length;
export const MAX_ADDED_A_DAY = 15;
const MAX_DEVICES = 4;
/** How long to wait before asking one more person. */
export const STEP = 10 * 60_000;
/** A heavy day asks this many people first, so nobody is asked every time. */
const FIRST_ASKED = 2;
/** An unanswered press stops asking after this long. */
export const PRESS_LASTS = DAY;

export const activePress = (c: Circle, now: number) => {
  const p = c.presses[0];
  return p && !p.ended && now - p.asked < PRESS_LASTS ? p : null;
};

const person = (c: Circle, id: string) => {
  const p = c.people.find(x => x.id === id);
  if (!p) throw new Problem('That person is not in your group any more.', 404);
  return p;
};

const live = (c: Circle, now: number) => {
  const p = activePress(c, now);
  if (!p) throw new Problem('This has already ended.', 409);
  return p;
};

/** Forgets old bad days. */
export function prune(c: Circle, now: number) {
  c.presses = c.presses.filter(p => now - p.at < KEEP_PRESSES);
  if (c.added) c.added = c.added.filter(t => now - t < DAY);
}

export function addPerson(c: Circle, p: { id: string; codeHash: string; name: string; job: Job }, now = Date.now()) {
  const today = (c.added ?? []).filter(t => now - t < DAY);
  if (today.length >= MAX_ADDED_A_DAY) throw new Problem('That\u2019s a lot of invitations for one day. Try again tomorrow.', 429);
  c.added = [...today, now];
  if (c.people.length >= MAX_PEOPLE) throw new Problem(`You can have up to ${MAX_PEOPLE} people.`);
  const color = COLORS.find(x => !c.people.some(q => q.color === x)) ?? COLORS[0];
  c.people.push({ ...p, color, status: 'invited' });
}

export function changeJob(c: Circle, id: string, job: Job) {
  person(c, id).job = job;
}

export function removePerson(c: Circle, id: string) {
  c.people = c.people.filter(p => p.id !== id);
  c.glads = c.glads.filter(g => g.personId !== id);
  for (const p of c.presses) {
    delete p.answers[id];
    for (const a of Object.values(p.answers)) if (a.extra) a.extra = a.extra.filter(x => x !== id);
    p.order = p.order?.filter(x => x !== id);
    p.resting = p.resting?.filter(x => x !== id);
    p.notified = p.notified?.filter(x => x !== id);
  }
}

/** Everybody's hellos start again from day one. */
function newBadDay(c: Circle, now: number) {
  c.since = now;
  for (const x of c.people) x.hello = { how: x.hello?.how };
}

function hourIn(zone: string, now: number): number {
  return Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: zone }).format(now));
}

const realYes = (c: Circle, id: string) => c.presses.filter(p => !p.practice && p.level !== 'now' && p.answers[id]?.yes);

export function isResting(c: Circle, p: Person, now: number): boolean {
  const care = p.care;
  if (!care) return false;
  if (care.restUntil && now < care.restUntil) return true;
  if (care.limit !== null && realYes(c, p.id).filter(x => now - x.at < KEEP_PRESSES).length >= care.limit) return true;
  if (care.quiet) {
    const { from, to, zone } = care.quiet;
    const h = hourIn(zone, now);
    return from <= to ? h >= from && h < to : h >= from || h < to;
  }
  return false;
}

/** Whoever helped longest ago goes first. */
function inTurn(c: Circle): string[] {
  const last = (id: string) => realYes(c, id)[0]?.at ?? 0;
  return c.people.filter(p => p.status === 'in').map(p => p.id).sort((a, b) => last(a) - last(b));
}

/**
 * Who should be asked by now. Come now and practice ask everyone. Bad asks
 * everyone who is not resting. Heavy asks two. While nobody has said yes, each
 * refusal and each ten minutes brings in one more, resting people last.
 */
export function askedNow(c: Circle, p: Press, now: number): string[] {
  const joined = c.people.filter(x => x.status === 'in').map(x => x.id);
  if (p.level === 'now' || p.practice || !p.order) return joined;
  const order = [...p.order.filter(id => joined.includes(id)), ...joined.filter(id => !p.order?.includes(id))];
  const rests = (id: string) => p.resting?.includes(id) ?? false;
  const awake = order.filter(id => !rests(id));
  const line = [...awake, ...order.filter(rests)];
  const first = awake.length || line.length;
  const base = p.level === 'heavy' ? Math.min(FIRST_ASKED, first) : first;
  const answers = line.map(id => p.answers[id]).filter(Boolean);
  if (answers.some(a => a.yes)) return line.slice(0, base);
  return line.slice(0, base + answers.length + Math.floor((now - p.asked) / STEP));
}

export function startPress(c: Circle, p: { id: string; tokenHash: string; level: Level; practice?: boolean }, now: number) {
  if (!c.people.some(x => x.status === 'in')) throw new Problem('Nobody has joined yet. Send your invitations first.', 409);
  if (activePress(c, now)) throw new Problem('Your people are already being asked.', 409);
  const resting = c.people.filter(x => x.status === 'in' && isResting(c, x, now)).map(x => x.id);
  if (!p.practice) newBadDay(c, now);
  c.presses.unshift({ ...p, at: now, asked: now, answers: {}, order: inTurn(c), resting, notified: [] });
}

/**
 * Things got worse. Refusals are cleared so those people are asked again. For
 * Come now everyone is asked again, but nobody who said yes goes dark.
 */
export function raisePress(c: Circle, level: Level, now: number) {
  const p = live(c, now);
  if (p.practice) {
    // It was a practice, and now it is not. Practice answers mean nothing any more.
    p.practice = false;
    newBadDay(c, now);
    p.answers = {};
  } else if (LEVELS.indexOf(level) <= LEVELS.indexOf(p.level)) throw new Problem('That is not a step up.');
  p.level = level;
  p.asked = now;
  p.notified = [];
  p.answers = Object.fromEntries(Object.entries(p.answers).filter(([, a]) => a.yes).map(([id, a]) => [id, level === 'now' ? { ...a, before: true } : a]));
}

export function endPress(c: Circle, now: number) {
  live(c, now).ended = now;
}

export function join(c: Circle, id: string, yes: boolean) {
  person(c, id).status = yes ? 'in' : 'declined';
}

export function answer(c: Circle, id: string, a: Answer, now: number) {
  const who = person(c, id);
  if (who.status !== 'in') throw new Problem('Say yes to the invitation first.', 409);
  const press = live(c, now);
  const extra = a.yes ? press.answers[id]?.extra : undefined;
  press.answers[id] = extra ? { ...a, extra } : a;
}

/** Jobs still open today. They look the same whether someone refused or has not answered. */
function openJobs(c: Circle, press: Press, me: string, now: number): Person[] {
  const taken = new Set(Object.values(press.answers).flatMap(a => (a.yes ? a.extra ?? [] : [])));
  return askedNow(c, press, now)
    .filter(id => id !== me && !press.answers[id]?.yes && !taken.has(id))
    .map(id => person(c, id));
}

/** Someone who is already helping picks up another job. */
export function takeJob(c: Circle, id: string, from: string, now: number) {
  const press = live(c, now);
  const mine = press.answers[id];
  if (!mine?.yes) throw new Problem('Say yes to your own job first.', 409);
  if (!openJobs(c, press, id, now).some(p => p.id === from)) throw new Problem('Somebody already has that one. Thank you.', 409);
  mine.extra = [...(mine.extra ?? []), from];
}

export function setCare(c: Circle, id: string, care: Care) {
  person(c, id).care = care;
}

const withDevice = (list: Subscription[] | undefined, s: Subscription) => [s, ...(list ?? []).filter(x => x.endpoint !== s.endpoint)].slice(0, MAX_DEVICES);

/** Adds a phone to notify. Without a person, it is the owner's own phone. */
export function addPush(c: Circle, id: string | null, s: Subscription) {
  const target = id === null ? c : person(c, id);
  target.push = withDevice(target.push, s);
}

export function dropPush(c: Circle, endpoint: string) {
  for (const x of [c, ...c.people]) if (x.push) x.push = x.push.filter(s => s.endpoint !== endpoint);
}

/** People who should have a notification by now and have not had one. */
export function dueNow(c: Circle, now: number): string[] {
  const p = activePress(c, now);
  if (!p) return [];
  return askedNow(c, p, now).filter(id => !p.notified?.includes(id) && (!p.answers[id] || p.answers[id].before));
}

export function sayGlad(c: Circle, id: string, text: string, now: number) {
  person(c, id);
  const p = c.presses[0];
  if (p?.practice || !p?.answers[id]?.yes) throw new Problem('There is nothing to reply to right now.', 409);
  c.glads = [{ personId: id, pressId: p.id, text, at: now }, ...c.glads.filter(g => !(g.personId === id && g.pressId === p.id))].slice(0, 50);
}

const WHEN_TEXT: Record<When, string> = { now: 'right now', soon: 'within an hour', later: 'later today' };

export function comingText(p: Person, a: Answer, level: Level): string {
  if (level === 'now' && !a.before) return a.how === 'calling' ? 'Calling you right now' : 'On the way to you';
  return a.when ? `${p.job.coming}, ${WHEN_TEXT[a.when]}` : p.job.coming;
}

/** Real bad days in the last month, enough to suggest more support. */
export const OFTEN = 4;

/**
 * What the person who pressed can see. A "can't" must look exactly like no
 * answer yet, so it is left out here rather than hidden on the page.
 */
export function ownerView(c: Circle, now: number) {
  const press = activePress(c, now);
  const glad = c.glads[0];
  return {
    name: c.name,
    people: c.people.map(p => ({
      id: p.id, name: p.name, color: p.color, job: p.job, status: p.status,
      resting: p.status === 'in' && isResting(c, p, now), alerts: Boolean(p.push?.length),
    })),
    often: c.presses.filter(p => !p.practice).length >= OFTEN,
    press: press && {
      level: press.level,
      practice: Boolean(press.practice),
      /** True when a notification reaches everybody, so nothing has to be sent by hand. */
      alerted: c.people.every(p => p.status !== 'in' || Boolean(p.push?.length)),
      waited: now - press.asked,
      people: c.people.filter(p => p.status === 'in').map(p => {
        const a = press.answers[p.id];
        const extra = (a?.yes && a.extra ? a.extra : []).map(id => c.people.find(x => x.id === id)?.job.coming).filter(Boolean);
        return {
          id: p.id, name: p.name, color: p.color,
          coming: a?.yes ? [comingText(p, a, press.level), ...extra].join('. Also ').replace(/Also (.)/g, (_, x) => `Also ${x.toLowerCase()}`) : null,
          // Fixed when the day began. If it changed as people were brought in, it would give away a refusal.
          resting: !a?.yes && press.level !== 'now' && !press.practice && (press.resting?.includes(p.id) ?? false),
        };
      }),
    },
    glad: glad ? { name: c.people.find(p => p.id === glad.personId)?.name ?? '', text: glad.text } : null,
  };
}
export type OwnerView = ReturnType<typeof ownerView>;

/**
 * What the one link sent to everybody opens. It works while that day lasts, and
 * afterwards only for those who helped, so they can say they were glad.
 */
export function pressLink(c: Circle, pressId: string, chosen: string | null, now: number): 'ok' | 'choose' | 'gone' {
  const p = c.presses[0];
  if (p?.id !== pressId) return 'gone';
  const known = c.people.some(x => x.id === chosen && x.status === 'in');
  if (activePress(c, now)) return known ? 'ok' : 'choose';
  return known && chosen && p.answers[chosen]?.yes ? 'ok' : 'gone';
}

/** What one helper can see: their own part, and nothing about anyone else. */
export function helperView(c: Circle, id: string, now: number) {
  const p = person(c, id);
  const active = activePress(c, now);
  const last = c.presses[0];
  const mine = active?.answers[id];
  const helpedLast = last?.answers[id]?.yes && !last.practice ? last : null;
  const glad = c.glads.find(g => g.personId === id && g.pressId === helpedLast?.id);
  // Three days to say it, then half a day of thanks, so the hellos can take over.
  const thanksOpen = glad ? now - glad.at < DAY / 2 : now - (last?.at ?? 0) < 3 * DAY;
  return {
    circle: c.id,
    owner: c.name,
    name: p.name,
    color: p.color,
    job: p.job,
    status: p.status,
    care: p.care ?? { limit: null, quiet: null, restUntil: null },
    alerts: Boolean(p.push?.length),
    hello: active ? null : helloDue(c, p, now)?.line ?? null,
    howAreYou: !active && askHowTheyAre(c, p, now),
    press: active && p.status === 'in' ? {
      level: active.level,
      practice: Boolean(active.practice),
      asked: askedNow(c, active, now).includes(id),
      answer: mine && !mine.before ? { yes: mine.yes, when: mine.when, how: mine.how } : null,
      extra: (mine?.yes ? mine.extra ?? [] : []).map(x => c.people.find(q => q.id === x)?.job).filter(j => j !== undefined),
      open: mine?.yes && !mine.before && active.level !== 'now' && !active.practice ? openJobs(c, active, id, now).map(x => ({ id: x.id, title: x.job.title })) : [],
    } : null,
    thanked: !active && helpedLast && thanksOpen ? { glad: glad?.text ?? null } : null,
  };
}
export type HelperView = ReturnType<typeof helperView>;
