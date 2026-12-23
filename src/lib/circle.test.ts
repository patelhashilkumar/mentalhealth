import test from 'node:test';
import assert from 'node:assert/strict';
import { JOBS } from './jobs.ts';
import {
  GLADS, KEEP_PRESSES, PRESS_LASTS, activePress, addPerson, answer, endPress, helperView, join, ownerView, pressLink, prune,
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
  assert.deepEqual(helperView(c, 'Mum', T + 1000).press?.answer, { yes: true });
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
