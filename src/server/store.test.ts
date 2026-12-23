import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { newId, newSecret, matches, scramble, splitKey } from './keys.ts';
import { create, erase, read, update } from './store.ts';
import type { Circle } from '../lib/circle.ts';

const dir = mkdtempSync(path.join(tmpdir(), 'mindwell-'));
process.env.MINDWELL_DATA = dir;
test.after(() => rmSync(dir, { recursive: true, force: true }));
const fresh = (): Circle => ({ id: newId(), keyHash: '', name: 'Sam', people: [], presses: [], glads: [] });

test('changes at the same moment all survive', async () => {
  const c = fresh();
  await create(c);
  await Promise.all(Array.from({ length: 40 }, (_, i) => Promise.all([
    update(c.id, x => { x.glads.push({ personId: String(i), pressId: '', text: '', at: 0 }); }), read(c.id),
  ])));
  assert.equal((await read(c.id))?.glads.length, 40);
  assert.deepEqual(readdirSync(dir).filter(f => f.endsWith('.tmp')), []);
});

test('a failed change saves nothing and does not block the next', async () => {
  const c = fresh();
  await create(c);
  await assert.rejects(update(c.id, x => { x.name = 'broken'; throw new Error('no'); }));
  assert.equal((await read(c.id))?.name, 'Sam');
  await update(c.id, x => { x.name = 'Alex'; });
  assert.equal((await read(c.id))?.name, 'Alex');
});

test('erase removes the file, and missing groups are null', async () => {
  const c = fresh();
  await create(c);
  await erase(c.id);
  assert.equal(await read(c.id), null);
  assert.equal(await update(c.id, () => 1), null);
});

test('refuses to run where files are wiped, and refuses odd ids', async () => {
  process.env.K_SERVICE = 'x';
  await assert.rejects(create(fresh()), /database/);
  delete process.env.K_SERVICE;
  await assert.rejects(read('../../secrets'), /Bad group id/);
});

test('keys are checked, never stored', () => {
  const s = newSecret();
  assert.ok(matches(s, scramble(s)));
  assert.ok(!matches(newSecret(), scramble(s)));
  const id = newId();
  assert.deepEqual(splitKey(`${id}.${s}`, 1), [id, s]);
  for (const bad of [null, '', s, `${id}.short`, `../x.${s}`, `${id}.${id}.${s}`]) assert.equal(splitKey(bad, 1), null);
});
