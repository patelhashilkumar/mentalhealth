import { KEEP_PRESSES, PRESS_LASTS, STEP, activePress, askedNow, type Circle, type Person } from './circle.ts';

const DAY = 86_400_000;

/** Days after a bad day to say hello: 1, 3, 7, weekly for two months, then monthly for a year. */
export const HELLO_DAYS = [1, 3, 7, 14, 21, 28, 35, 42, 49, 56, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360];
const HOW_ARE_YOU_EVERY = 14 * DAY;

/** Ready-made lines, so saying hello takes one tap. None of them asks for an update. */
export const HELLOS = [
  'Thinking of you today. No need to reply.',
  'Saw something that made me think of you. Hope today is gentle.',
  'Want company this week? A walk, a film, or just sitting.',
  'No news needed. Just saying hi.',
  'I\u2019m making too much food on Sunday. Want some?',
  'Glad you\u2019re in my life. That\u2019s all.',
  'I\u2019m free for a call tonight, even a silent one.',
  'Remember that time we laughed until we cried? Same again soon?',
];

/** Which hello is due, if any. Only the latest counts, so missed ones never pile up. */
export function helloDue(c: Circle, p: Person, now: number): { step: number; line: string } | null {
  if (p.status !== 'in' || !c.since || (p.care?.restUntil && now < p.care.restUntil)) return null;
  const days = (now - c.since) / DAY;
  if (days > 370) return null;
  const step = HELLO_DAYS.filter(d => d <= days).length - 1;
  if (step < 0 || step <= (p.hello?.done ?? -1)) return null;
  return { step, line: HELLOS[step % HELLOS.length] };
}

export function helloDone(c: Circle, p: Person, now: number) {
  const due = helloDue(c, p, now);
  if (due) p.hello = { ...p.hello, done: due.step };
}

/** Helpers get asked how they are too, every second week through the year after a bad day. */
export function askHowTheyAre(c: Circle, p: Person, now: number): boolean {
  if (p.status !== 'in' || !c.since || now - c.since > 370 * DAY) return false;
  return now - Math.max(c.since, p.hello?.how ?? 0) >= HOW_ARE_YOU_EVERY;
}

/** When this group next needs looking at: a slow answer, a hello, or an old day to delete. */
export function nextWake(c: Circle, now: number): number | null {
  const times: number[] = c.presses.map(p => p.at + KEEP_PRESSES);
  const press = activePress(c, now);
  if (press) {
    times.push(press.asked + PRESS_LASTS);
    const waiting = !Object.values(press.answers).some(a => a.yes) && askedNow(c, press, now).length < c.people.filter(p => p.status === 'in').length;
    if (waiting) times.push(press.asked + (Math.floor((now - press.asked) / STEP) + 1) * STEP);
  }
  if (c.since) {
    const next = HELLO_DAYS.map(d => c.since! + d * DAY).find(t => t > now);
    if (next) times.push(next);
  }
  return times.length ? Math.max(now, Math.min(...times)) : null;
}
