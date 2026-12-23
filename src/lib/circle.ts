import { JOBS, type Job } from './jobs.ts';

export const COLORS = ['gold', 'sky', 'lilac', 'mint', 'coral'] as const;
export type Color = (typeof COLORS)[number];

export const LEVELS = ['heavy', 'bad', 'now'] as const;
export type Level = (typeof LEVELS)[number];

export const WHENS = ['now', 'soon', 'later'] as const;
export type When = (typeof WHENS)[number];

export const GLADS = ['Glad you asked. Always ask.', 'I wanted to be there. Ask me again.', 'You were never a bother.'];

export type Person = {
  id: string;
  codeHash: string;
  name: string;
  color: Color;
  job: Job;
  status: 'invited' | 'in' | 'declined';
};

export type Answer = {
  yes: boolean;
  when?: When;
  how?: 'going' | 'calling';
  /** Said before things got worse. They are asked again, but stay lit for the owner. */
  before?: true;
};

export type Press = {
  id: string;
  tokenHash: string;
  level: Level;
  at: number;
  /** When it was last raised, so waiting is counted from then. */
  asked: number;
  ended?: number;
  answers: Record<string, Answer>;
};

export type Circle = {
  id: string;
  keyHash: string;
  name: string;
  people: Person[];
  presses: Press[];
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
}

export function addPerson(c: Circle, p: { id: string; codeHash: string; name: string; job: Job }) {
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
  for (const p of c.presses) delete p.answers[id];
}

export function startPress(c: Circle, p: { id: string; tokenHash: string; level: Level }, now: number) {
  if (!c.people.some(x => x.status === 'in')) throw new Problem('Nobody has joined yet. Send your invitations first.', 409);
  if (activePress(c, now)) throw new Problem('Your people are already being asked.', 409);
  c.presses.unshift({ ...p, at: now, asked: now, answers: {} });
}

/**
 * Things got worse. Refusals are cleared so those people are asked again. For
 * Come now everyone is asked again, but nobody who said yes goes dark.
 */
export function raisePress(c: Circle, level: Level, now: number) {
  const p = live(c, now);
  if (LEVELS.indexOf(level) <= LEVELS.indexOf(p.level)) throw new Problem('That is not a step up.');
  p.level = level;
  p.asked = now;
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
  live(c, now).answers[id] = a;
}

export function sayGlad(c: Circle, id: string, text: string, now: number) {
  person(c, id);
  const p = c.presses[0];
  if (!p?.answers[id]?.yes) throw new Problem('There is nothing to reply to right now.', 409);
  c.glads = [{ personId: id, pressId: p.id, text, at: now }, ...c.glads.filter(g => !(g.personId === id && g.pressId === p.id))].slice(0, 50);
}

const WHEN_TEXT: Record<When, string> = { now: 'right now', soon: 'within an hour', later: 'later today' };

export function comingText(p: Person, a: Answer, level: Level): string {
  if (level === 'now' && !a.before) return a.how === 'calling' ? 'Calling you right now' : 'On the way to you';
  return a.when ? `${p.job.coming}, ${WHEN_TEXT[a.when]}` : p.job.coming;
}

/**
 * What the person who pressed can see. A "can't" must look exactly like no
 * answer yet, so it is left out here rather than hidden on the page.
 */
export function ownerView(c: Circle, now: number) {
  const press = activePress(c, now);
  const glad = c.glads[0];
  return {
    name: c.name,
    people: c.people.map(({ id, name, color, job, status }) => ({ id, name, color, job, status })),
    press: press && {
      level: press.level,
      waited: now - press.asked,
      people: c.people.filter(p => p.status === 'in').map(p => {
        const a = press.answers[p.id];
        return { id: p.id, name: p.name, color: p.color, coming: a?.yes ? comingText(p, a, press.level) : null };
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
  const helpedLast = last?.answers[id]?.yes ? last : null;
  return {
    circle: c.id,
    owner: c.name,
    name: p.name,
    color: p.color,
    job: p.job,
    status: p.status,
    press: active && p.status === 'in' ? { level: active.level, answer: mine && !mine.before ? mine : null } : null,
    thanked: !active && helpedLast ? { glad: c.glads.find(g => g.personId === id && g.pressId === helpedLast.id)?.text ?? null } : null,
  };
}
export type HelperView = ReturnType<typeof helperView>;

export const isListedJob = (j: Job) => JOBS.some(x => x.title === j.title);
