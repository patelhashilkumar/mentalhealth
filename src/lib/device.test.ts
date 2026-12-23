import test from 'node:test';
import assert from 'node:assert/strict';
import { pack, unpack } from './device.ts';

test('a button survives the trip to another phone', () => {
  const mine = { key: 'abc.def', codes: { a: 'x.y.z' }, lessons: { a: 'ocd' as const }, token: 'p.q.r' };
  assert.deepEqual(unpack(pack(mine)), mine);
  assert.ok(/^[\w-]+$/.test(pack(mine)));
  for (const bad of ['', '%%%', 'bm90IGpzb24', btoa('null'), btoa('{"key":5}')]) assert.equal(unpack(bad), null);
});
