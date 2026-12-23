import test from 'node:test';
import assert from 'node:assert/strict';
import { HELLOS, HELLO_DAYS, askHowTheyAre, helloDone, helloDue, nextWake } from './hello.ts';
import { JOBS } from './jobs.ts';
import {
  GLADS, KEEP_PRESSES, MAX_ADDED_A_DAY, PRESS_LASTS, STEP, activePress, addPerson, addPush, answer, askedNow, dropPush, dueNow, isResting, setCare, takeJob, endPress, helperView, join, ownerView, pressLink, prune,
  raisePress, removePerson, sayGlad, startPress, type Circle,
} from './circle.ts';

const T = 1_800_000_000_000;
function group(...names: string[]): Circle {
  const c: Circle = { id: 'c', keyHash: 'k', name: 'Sam', people: [], presses: [], glads: [] };
  names.forEach((name, i) => {
    addPerson(c, { id: name, codeHash: `h${i}`, name, job: JOBS[i] });
    join(c, name, true);
  });
  return c;
}
const press = (c: Circle, level: 'heavy' | 'bad' | 'now' = 'bad', at = T) => startPress(c, { id: `p${at}`, tokenHash: 't', level }, at);

test('saying no looks exactly like not having answered', () => {
  const quiet = group('Mum', 'Dev');
  const refused = group('Mum', 'Dev');
  press(quiet);
  press(refused);
  answer(refused, 'Mum', { yes: false }, T + 5);
  assert.deepEqual(ownerView(refused, T + 9), ownerView(quiet, T + 9));
});

test('a yes shows what is coming', () => {
  const c = group('Mum', 'Dev');
  press(c);
  answer(c, 'Mum', { yes: true, when: 'soon' }, T);
  assert.equal(ownerView(c, T).press?.people[0].coming, 'Bringing food, within an hour');
  assert.equal(ownerView(c, T).press?.people[1].coming, null);
});

test('helpers see nothing about each other, and no secrets leave', () => {
  const c = group('Mum', 'Dev');
  press(c);
  answer(c, 'Dev', { yes: false }, T);
  const seen = JSON.stringify(helperView(c, 'Mum', T));
  assert.ok(!seen.includes('Dev'));
  for (const view of [seen, JSON.stringify(ownerView(c, T))]) assert.ok(!/Hash/.test(view));
});

test('only people who said yes to the invitation are asked', () => {
  const c = group('Mum');
  addPerson(c, { id: 'New', codeHash: 'x', name: 'New', job: JOBS[0] });
  press(c);
  assert.deepEqual(ownerView(c, T).press?.people.map(p => p.name), ['Mum']);
  assert.equal(helperView(c, 'New', T).press, null);
  assert.throws(() => answer(c, 'New', { yes: true }, T), /invitation/);
});

test('cannot press with nobody, or twice at once', () => {
  assert.throws(() => press(group()), /Nobody has joined/);
  const c = group('Mum');
  press(c);
  assert.throws(() => press(c, 'heavy', T + 1), /already/);
  endPress(c, T + 2);
  press(c, 'heavy', T + 3);
});

test('getting worse asks again: refusals are cleared, and Come now asks everyone', () => {
  const c = group('Mum', 'Dev');
  press(c, 'heavy');
  answer(c, 'Mum', { yes: true }, T);
  answer(c, 'Dev', { yes: false }, T);
  raisePress(c, 'bad', T + 1000);
  assert.equal(helperView(c, 'Mum', T + 1000).press?.answer?.yes, true);
  assert.equal(helperView(c, 'Dev', T + 1000).press?.answer, null);
  raisePress(c, 'now', T + 2000);
  assert.equal(helperView(c, 'Mum', T + 2000).press?.answer, null, 'Mum is asked again');
  assert.equal(ownerView(c, T + 2000).press?.people[0].coming, 'Bringing food', 'but never goes dark for Sam');
  answer(c, 'Mum', { yes: true, how: 'going' }, T + 2100);
  assert.equal(ownerView(c, T + 2100).press?.people[0].coming, 'On the way to you');
  assert.equal(ownerView(c, T + 2500).press?.waited, 500);
  assert.throws(() => raisePress(c, 'bad', T + 3000), /step up/);
});

test('Come now replaces the usual job', () => {
  const c = group('Mum');
  press(c, 'now');
  answer(c, 'Mum', { yes: true, how: 'calling' }, T);
  assert.equal(ownerView(c, T).press?.people[0].coming, 'Calling you right now');
});

test('glad you asked reaches the owner once per bad day, only from those who helped', () => {
  const c = group('Mum', 'Dev');
  press(c);
  answer(c, 'Mum', { yes: true }, T);
  answer(c, 'Dev', { yes: false }, T);
  endPress(c, T + 1);
  assert.deepEqual(helperView(c, 'Mum', T + 2).thanked, { glad: null });
  assert.equal(helperView(c, 'Dev', T + 2).thanked, null);
  assert.throws(() => sayGlad(c, 'Dev', GLADS[0], T + 2));
  sayGlad(c, 'Mum', GLADS[0], T + 2);
  sayGlad(c, 'Mum', GLADS[1], T + 3);
  assert.equal(c.glads.length, 1);
  assert.deepEqual(ownerView(c, T + 4).glad, { name: 'Mum', text: GLADS[1] });
});

test('the link sent to everyone lasts for that day and its thank-you, no longer', () => {
  const c = group('Mum', 'Dev');
  press(c);
  assert.equal(pressLink(c, 'pX', 'Mum', T), 'gone');
  const id = c.presses[0].id;
  assert.equal(pressLink(c, id, null, T), 'choose');
  assert.equal(pressLink(c, id, 'stranger', T), 'choose');
  assert.equal(pressLink(c, id, 'Dev', T), 'ok');
  answer(c, 'Dev', { yes: true }, T);
  endPress(c, T + 1);
  assert.equal(pressLink(c, id, 'Dev', T + 2), 'ok');
  assert.equal(pressLink(c, id, 'Mum', T + 2), 'gone', 'only helpers are thanked');
  assert.equal(pressLink(c, id, null, T + 2), 'gone');
  press(c, 'heavy', T + 5);
  assert.equal(pressLink(c, id, 'Dev', T + 6), 'gone', 'an old link never opens a new day');
});

test('a removed person leaves no trace and frees their colour', () => {
  const c = group('Mum', 'Dev');
  press(c);
  answer(c, 'Mum', { yes: true }, T);
  sayGlad(c, 'Mum', GLADS[0], T);
  removePerson(c, 'Mum');
  assert.ok(!JSON.stringify(c).includes('Mum'));
  assert.throws(() => helperView(c, 'Mum', T), /not in your group/);
  addPerson(c, { id: 'Ana', codeHash: 'z', name: 'Ana', job: JOBS[0] });
  assert.equal(new Set(c.people.map(p => p.color)).size, 2);
});

test('five people at most', () => {
  const c = group('a', 'b', 'c', 'd', 'e');
  assert.equal(new Set(c.people.map(p => p.color)).size, 5);
  assert.throws(() => addPerson(c, { id: 'f', codeHash: '', name: 'f', job: JOBS[0] }), /up to 5/);
});

test('a forgotten press stops after a day, and is deleted after thirty', () => {
  const c = group('Mum');
  press(c);
  assert.ok(activePress(c, T + PRESS_LASTS - 1));
  assert.equal(activePress(c, T + PRESS_LASTS), null);
  assert.throws(() => answer(c, 'Mum', { yes: true }, T + PRESS_LASTS), /ended/);
  c.presses[0].answers.Mum = { yes: true };
  assert.deepEqual(helperView(c, 'Mum', T + PRESS_LASTS).thanked, { glad: null });
  prune(c, T + KEEP_PRESSES);
  assert.equal(c.presses.length, 0);
});

const REST = { limit: null, quiet: null, restUntil: T + 1e9 };
const askedIn = (c: Circle, at: number) => askedNow(c, c.presses[0], at);

test('a heavy day asks two, then one more for each refusal or ten minutes, until someone says yes', () => {
  const c = group('a', 'b', 'c', 'd');
  press(c, 'heavy');
  assert.deepEqual(askedIn(c, T), ['a', 'b']);
  answer(c, 'a', { yes: false }, T);
  assert.deepEqual(askedIn(c, T), ['a', 'b', 'c']);
  assert.deepEqual(askedIn(c, T + STEP), ['a', 'b', 'c', 'd']);
  answer(c, 'b', { yes: true }, T);
  assert.deepEqual(askedIn(c, T + 5 * STEP), ['a', 'b']);
});

test('people take turns: whoever helped longest ago is asked first', () => {
  const c = group('a', 'b', 'c');
  press(c, 'heavy');
  answer(c, 'a', { yes: true }, T);
  endPress(c, T + 1);
  press(c, 'heavy', T + 10);
  assert.deepEqual(askedIn(c, T + 10), ['b', 'c']);
});

test('resting people are left alone, but not if there is nobody else, and never for Come now', () => {
  const c = group('a', 'b');
  setCare(c, 'a', REST);
  press(c);
  assert.deepEqual(askedIn(c, T), ['b']);
  assert.deepEqual(askedIn(c, T + STEP), ['b', 'a'], 'nobody answered, so everyone is needed');
  raisePress(c, 'now', T + 5);
  assert.deepEqual(askedIn(c, T + 5), ['a', 'b']);
  const alone = group('a');
  setCare(alone, 'a', REST);
  press(alone);
  assert.deepEqual(askedIn(alone, T), ['a']);
});

test('refusals stay secret on heavy days, with resting people and everything', () => {
  const make = () => { const c = group('a', 'b', 'c', 'd'); setCare(c, 'd', REST); press(c, 'heavy'); return c; };
  const quiet = make();
  const refused = make();
  for (const id of ['a', 'b', 'c']) answer(refused, id, { yes: false }, T);
  assert.deepEqual(ownerView(refused, T + 9), ownerView(quiet, T + 9));
  assert.ok(askedIn(refused, T).includes('d'));
});

test('limits and quiet hours', () => {
  const c = group('a', 'b');
  setCare(c, 'a', { limit: 1, quiet: null, restUntil: null });
  const a = c.people[0];
  assert.equal(isResting(c, a, T), false);
  press(c);
  answer(c, 'a', { yes: true }, T);
  endPress(c, T + 1);
  assert.equal(isResting(c, a, T + 2), true);
  assert.equal(isResting(c, a, T + KEEP_PRESSES), false);
  setCare(c, 'a', { limit: null, quiet: { from: 22, to: 8, zone: 'Asia/Kolkata' }, restUntil: null });
  assert.equal(isResting(c, a, Date.UTC(2026, 0, 1, 18, 0)), true, '23:30 in India');
  assert.equal(isResting(c, a, Date.UTC(2026, 0, 1, 3, 0)), false, '08:30 in India');
});

test('open jobs can be picked up once, without saying why they are open', () => {
  const c = group('Mum', 'Dev', 'Ana');
  press(c);
  assert.throws(() => takeJob(c, 'Mum', 'Dev', T), /own job first/);
  answer(c, 'Mum', { yes: true }, T);
  const before = helperView(c, 'Mum', T).press?.open;
  answer(c, 'Dev', { yes: false }, T);
  assert.deepEqual(helperView(c, 'Mum', T).press?.open, before);
  takeJob(c, 'Mum', 'Dev', T);
  assert.equal(ownerView(c, T).press?.people[0].coming, 'Bringing food. Also staying on a call with you');
  answer(c, 'Mum', { yes: true, when: 'now' }, T);
  assert.match(ownerView(c, T).press?.people[0].coming ?? '', /right now\. Also staying/, 'kept when they say when');
  answer(c, 'Ana', { yes: true }, T);
  assert.throws(() => takeJob(c, 'Ana', 'Dev', T), /already has/);
  removePerson(c, 'Dev');
  assert.equal(ownerView(c, T).press?.people[0].coming, 'Bringing food, right now');
});

test('a practice asks everyone, counts for nothing, and can turn real', () => {
  const c = group('a', 'b', 'd');
  setCare(c, 'a', { limit: 1, quiet: null, restUntil: null });
  startPress(c, { id: 'x', tokenHash: 't', level: 'heavy', practice: true }, T);
  assert.equal(askedIn(c, T).length, 3);
  answer(c, 'a', { yes: true }, T);
  assert.equal(isResting(c, c.people[0], T), false);
  raisePress(c, 'heavy', T + 1);
  assert.equal(ownerView(c, T + 1).press?.practice, false);
  assert.equal(ownerView(c, T + 1).press?.people[0].coming, null);
  assert.equal(askedIn(c, T + 1).length, 2);
  endPress(c, T + 2);
  startPress(c, { id: 'y', tokenHash: 't', level: 'heavy', practice: true }, T + 3);
  answer(c, 'a', { yes: true }, T + 3);
  endPress(c, T + 4);
  assert.equal(helperView(c, 'a', T + 5).thanked, null);
});

test('notifications go to people who are asked and have not answered, once a round', () => {
  const c = group('a', 'b', 'c');
  press(c, 'heavy');
  assert.deepEqual(dueNow(c, T), ['a', 'b']);
  c.presses[0].notified = ['a', 'b'];
  assert.deepEqual(dueNow(c, T), []);
  assert.deepEqual(dueNow(c, T + STEP), ['c']);
  answer(c, 'a', { yes: true }, T);
  raisePress(c, 'now', T + 1);
  assert.deepEqual(dueNow(c, T + 1), ['a', 'b', 'c'], 'getting worse reaches everyone, even those already coming');
  endPress(c, T + 2);
  assert.deepEqual(dueNow(c, T + 3), []);
});

test('phones are remembered once each, never shown, and can be dropped', () => {
  const c = group('a');
  const s = (n: number) => ({ endpoint: `https://fcm.googleapis.com/${n}`, keys: { p256dh: 'p', auth: 'q' } });
  for (const n of [1, 1, 2, 3, 4, 5]) addPush(c, 'a', s(n));
  addPush(c, null, s(9));
  assert.equal(c.people[0].push?.length, 4);
  assert.ok(!JSON.stringify([ownerView(c, T), helperView(c, 'a', T)]).includes('fcm'));
  assert.equal(ownerView(c, T).people[0].alerts, true);
  dropPush(c, s(5).endpoint);
  assert.equal(c.people[0].push?.length, 3);
});

test('groups saved by stage 1 still work', () => {
  const c = group('a', 'b');
  c.presses.unshift({ id: 'old', tokenHash: 't', level: 'heavy', at: T, asked: T, answers: { a: { yes: true } } });
  assert.deepEqual(askedIn(c, T), ['a', 'b']);
  assert.equal(ownerView(c, T).press?.people[0].coming, 'Bringing food');
  assert.ok(helperView(c, 'b', T).press);
});

test('invitations cannot be sent endlessly', () => {
  const c = group();
  const add = (i: number, at: number) => { addPerson(c, { id: `n${i}`, codeHash: '', name: 'n', job: JOBS[0] }, at); removePerson(c, `n${i}`); };
  for (let i = 0; i < MAX_ADDED_A_DAY; i++) add(i, T);
  assert.throws(() => add(99, T + 5), /tomorrow/);
  add(100, T + 86_400_000);
});

const DAY = 86_400_000;

test('hellos run for a year after a bad day, never pile up, and start again after a new one', () => {
  const c = group('Mum');
  const mum = c.people[0];
  assert.equal(helloDue(c, mum, T), null, 'nothing before the first bad day');
  press(c);
  endPress(c, T + 1);
  assert.equal(helloDue(c, mum, T + DAY - 1), null);
  assert.equal(helloDue(c, mum, T + DAY)?.line, HELLOS[0]);
  assert.equal(helloDue(c, mum, T + 8 * DAY)?.step, 2, 'missed ones are skipped');
  helloDone(c, mum, T + 8 * DAY);
  assert.equal(helloDue(c, mum, T + 13 * DAY), null);
  let sent = 0;
  for (let d = 9; d < 500; d++) if (helloDue(c, mum, T + d * DAY)) { sent++; helloDone(c, mum, T + d * DAY); prune(c, T + d * DAY); }
  assert.equal(sent, HELLO_DAYS.length - 3);
  press(c, 'heavy', T + 600 * DAY);
  endPress(c, T + 600 * DAY + 1);
  assert.equal(helloDue(c, mum, T + 601 * DAY)?.step, 0);
});

test('no hellos during a bad day, on a break, or after a practice', () => {
  const c = group('Mum');
  startPress(c, { id: 'x', tokenHash: 't', level: 'heavy', practice: true }, T);
  endPress(c, T + 1);
  assert.equal(helloDue(c, c.people[0], T + 2 * DAY), null);
  press(c, 'bad', T);
  assert.equal(helperView(c, 'Mum', T + 1).hello, null);
  endPress(c, T + 2);
  assert.equal(helperView(c, 'Mum', T + DAY).hello, HELLOS[0]);
  setCare(c, 'Mum', { limit: null, quiet: null, restUntil: T + 5 * DAY });
  assert.equal(helperView(c, 'Mum', T + DAY).hello, null);
});

test('the thank-you page steps aside for the hellos', () => {
  const make = () => { const c = group('Mum'); press(c); answer(c, 'Mum', { yes: true }, T); endPress(c, T + 1); return c; };
  const said = make();
  sayGlad(said, 'Mum', GLADS[0], T + 2);
  assert.ok(helperView(said, 'Mum', T + 3).thanked);
  assert.equal(helperView(said, 'Mum', T + DAY).thanked, null);
  assert.ok(helperView(said, 'Mum', T + DAY).hello);
  const silent = make();
  assert.deepEqual(helperView(silent, 'Mum', T + 2 * DAY).thanked, { glad: null }, 'still time to say it');
  assert.equal(helperView(silent, 'Mum', T + 3 * DAY).thanked, null);
});

test('helpers are asked how they are every second week', () => {
  const c = group('Mum');
  const mum = c.people[0];
  press(c);
  assert.equal(askHowTheyAre(c, mum, T + 13 * DAY), false);
  assert.equal(askHowTheyAre(c, mum, T + 14 * DAY), true);
  mum.hello = { how: T + 14 * DAY };
  assert.equal(askHowTheyAre(c, mum, T + 20 * DAY), false);
  assert.equal(askHowTheyAre(c, mum, T + 28 * DAY), true);
  assert.equal(askHowTheyAre(c, mum, T + 400 * DAY), false);
});

test('each group wakes exactly when something is due', () => {
  const c = group('a', 'b', 'c');
  assert.equal(nextWake(c, T), null);
  press(c, 'heavy');
  assert.equal(nextWake(c, T), T + STEP);
  assert.equal(nextWake(c, T + STEP), T + DAY, 'all three are asked by then');
  answer(c, 'a', { yes: true }, T);
  assert.equal(nextWake(c, T), T + DAY);
  endPress(c, T + 1);
  assert.equal(nextWake(c, T + 2 * DAY), T + 3 * DAY);
  assert.equal(nextWake(c, T + 28 * DAY), T + KEEP_PRESSES);
  prune(c, T + 31 * DAY);
  assert.equal(nextWake(c, T + 360 * DAY), null, 'and rests after a year');
});
