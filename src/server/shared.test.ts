import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { JOBS } from '../lib/jobs.ts';
import { STEP, addPerson, addPush, answer, endPress, join, startPress, type Circle } from '../lib/circle.ts';
import { matches, newId, newSecret, scramble, splitKey } from './keys.ts';
import { RETRY, isPushService, nudgeHellos, pushKeys, sweep, tellHelpers, tellOwner, type Note } from './notify.ts';
import { d1Store, store, useStore, type Database } from './store.ts';

/** D1 is SQLite, so plain SQLite runs the very same SQL. The pauses let requests overlap as they do online. */
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync('migrations/0001_groups.sql', 'utf8'));
const pause = () => new Promise(r => setTimeout(r, Math.random() * 4));
const prepare = (sql: string, v: (string | number | null)[] = []): ReturnType<Database['prepare']> => ({
  bind: (...x) => prepare(sql, x as typeof v),
  first: async <T>() => { await pause(); return (sqlite.prepare(sql).get(...v) as T) ?? null; },
  run: async () => { await pause(); return { meta: { changes: Number(sqlite.prepare(sql).run(...v).changes) } }; },
  all: async <T>() => { await pause(); return { results: sqlite.prepare(sql).all(...v) as T[] }; },
});
useStore(d1Store({ prepare }));

const DAY = 86_400_000;
const fresh = (): Circle => ({ id: newId(), keyHash: '', name: 'Sam', people: [], presses: [], glads: [] });
const phone = (who: string) => ({ endpoint: `https://fcm.googleapis.com/fcm/send/${who}`, keys: { p256dh: 'p', auth: 'a' } });
async function group(...names: string[]) {
  const c = fresh();
  names.forEach((n, i) => { addPerson(c, { id: n, codeHash: '', name: n, job: JOBS[i] }); join(c, n, true); addPush(c, n, phone(n)); });
  await (await store()).create(c);
  return c.id;
}
function recorder(result: 'ok' | 'gone' = 'ok') {
  const sent: { who: string; note: Note }[] = [];
  return { sent, send: async (s: { endpoint: string }, note: Note) => { sent.push({ who: s.endpoint.split('/').pop()!, note }); return result; } };
}

test('changes at the same moment all survive', async () => {
  const s = await store();
  const c = fresh();
  await s.create(c);
  const n = 12;
  await Promise.all(Array.from({ length: n }, (_, i) => Promise.all([
    s.update(c.id, x => { x.glads.push({ personId: String(i), pressId: '', text: '', at: 0 }); }), s.read(c.id),
  ])));
  assert.equal((await s.read(c.id))?.glads.length, n);
});

test('a failed change saves nothing and does not block the next', async () => {
  const s = await store();
  const c = fresh();
  await s.create(c);
  await assert.rejects(s.update(c.id, x => { x.name = 'broken'; throw new Error('no'); }));
  await s.update(c.id, x => { x.name = 'Alex'; });
  assert.equal((await s.read(c.id))?.name, 'Alex');
});

test('erase, missing groups and odd ids', async () => {
  const s = await store();
  const c = fresh();
  await s.create(c);
  await s.erase(c.id);
  assert.equal(await s.read(c.id), null);
  assert.equal(await s.update(c.id, () => 1), null);
  await assert.rejects(async () => s.read('../../secrets'), /Bad group id/);
});

test('notification keys are made once', async () => {
  const [a, b] = await Promise.all([pushKeys(), pushKeys()]);
  assert.deepEqual(a, b);
  assert.deepEqual(await pushKeys(), a);
});

test('keys are checked, never stored', () => {
  const s = newSecret();
  assert.ok(matches(s, scramble(s)));
  assert.ok(!matches(newSecret(), scramble(s)));
  const id = newId();
  assert.deepEqual(splitKey(`${id}.${s}`, 1), [id, s]);
  for (const bad of [null, '', s, `${id}.short`, `../x.${s}`, `${id}.${id}.${s}`]) assert.equal(splitKey(bad, 1), null);
});

test('only real notification services are ever contacted', () => {
  for (const ok of ['https://fcm.googleapis.com/fcm/send/x', 'https://web.push.apple.com/x', 'https://updates.push.services.mozilla.com/wpush/v2/x', 'https://wns2-by3p.notify.windows.com/w/?token=x'])
    assert.ok(isPushService(ok), ok);
  for (const bad of ['http://fcm.googleapis.com/x', 'https://localhost/x', 'https://169.254.169.254/latest', 'https://fcm.googleapis.com.evil.com/x', 'https://fcm.googleapis.com:8443/x', 'https://a@fcm.googleapis.com/x', 'nope'])
    assert.ok(!isPushService(bad), bad);
});

test('each person is told once, the next after ten minutes, and nothing private is on the lock screen', async () => {
  const s = await store();
  const id = await group('Mum', 'Dev', 'Ana');
  const now = Date.now();
  await s.update(id, c => startPress(c, { id: 'p', tokenHash: '', level: 'heavy' }, now));
  const r = recorder();
  await Promise.all([tellHelpers(id, now, r.send), tellHelpers(id, now, r.send), tellHelpers(id, now, r.send)]);
  assert.deepEqual(r.sent.map(x => x.who).sort(), ['Dev', 'Mum']);
  assert.ok(!/heavy|food|call with/i.test(JSON.stringify(r.sent)));
  await sweep(now + STEP - 5000, r.send);
  assert.equal(r.sent.length, 2, 'not a moment early');
  await sweep(now + STEP, r.send);
  assert.deepEqual(r.sent.slice(2).map(x => x.who), ['Ana']);
});

test('dead phones are forgotten, and the owner hears a yes', async () => {
  const s = await store();
  const id = await group('Mum');
  const now = Date.now();
  await s.update(id, c => { addPush(c, null, phone('Sam')); startPress(c, { id: 'p', tokenHash: '', level: 'bad' }, now); });
  await tellHelpers(id, now, recorder('gone').send);
  assert.equal((await s.read(id))?.people[0].push?.length, 0);
  const r = recorder();
  await tellOwner(id, 'Mum', r.send);
  assert.deepEqual(r.sent.map(x => [x.who, x.note.title]), [['Sam', 'Mum has got you']]);
});

test('a stumble is tried again, but not for ever', async () => {
  RETRY.scale = 0;
  const s = await store();
  for (const [failures, tries] of [[1, 2], [2, 3], [9, 3]]) {
    const id = await group('Mum');
    await s.update(id, c => startPress(c, { id: 'p', tokenHash: '', level: 'bad' }, Date.now()));
    let n = 0;
    await tellHelpers(id, Date.now(), async () => (++n <= failures ? 'failed' : 'ok'));
    assert.equal(n, tries);
  }
});

test('hello nudges come once each', async () => {
  const s = await store();
  const id = await group('Mum');
  const now = Date.now();
  await s.update(id, c => { startPress(c, { id: 'p', tokenHash: '', level: 'bad' }, now); answer(c, 'Mum', { yes: true }, now); endPress(c, now); });
  const r = recorder();
  await nudgeHellos(id, now + 60_000, r.send);
  assert.equal(r.sent.length, 0);
  await nudgeHellos(id, now + DAY, r.send);
  await nudgeHellos(id, now + DAY + 5, r.send);
  assert.equal(r.sent.length, 1);
  await nudgeHellos(id, now + 3 * DAY, r.send);
  assert.equal(r.sent.length, 2);
});

test('old days are deleted on time, even if nobody opens the site again', async () => {
  const s = await store();
  const id = await group('Mum');
  const long = Date.now() - 31 * DAY;
  await s.update(id, c => startPress(c, { id: 'p', tokenHash: '', level: 'bad' }, long));
  const quiet = await group('Dev');
  assert.ok(!(await s.due(Date.now())).includes(quiet), 'quiet groups are left alone');
  await sweep(Date.now(), recorder().send);
  assert.equal((await s.read(id))?.presses.length, 0);
});
