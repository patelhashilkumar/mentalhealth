import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JOBS } from './jobs.ts';
import { LESSONS, LESSON_IDS, isLesson } from './lessons.ts';
import { LINES } from './lines.ts';
import { HELLOS } from './hello.ts';

test('every lesson is complete and sourced', () => {
  for (const id of LESSON_IDS) {
    const l = LESSONS[id];
    assert.ok(l.help.length === 3 && l.avoid.length === 3 && l.say && l.more && l.like, id);
    assert.ok(l.sources.length > 0 && l.sources.every(s => s.url.startsWith('https://')), id);
  }
  assert.ok(isLesson('ocd') && !isLesson('constructor') && !isLesson(null));
});

test('a lesson takes about two minutes at most', () => {
  for (const id of LESSON_IDS) {
    const { sources: _, ...l } = LESSONS[id];
    const words = Object.values(l).flat().join(' ').split(/\s+/).length;
    assert.ok(words < 400, `${id}: ${words}`);
  }
});

test('OCD help never reassures, and eating disorder help never names numbers', () => {
  const ocd = [LESSONS.ocd.say, ...LESSONS.ocd.help].join(' ');
  assert.ok(!/it('|\u2019)s fine|you're safe|nothing (bad )?will|don('|\u2019)t worry/i.test(ocd));
  const eating = [LESSONS.eating.say, LESSONS.eating.like, ...LESSONS.eating.help].join(' ');
  assert.ok(!/calorie|\bkg\b|pounds|\d/.test(eating));
});

test('nothing we give people to say blames or commands', () => {
  for (const line of [...JOBS.map(j => j.say), ...LESSON_IDS.map(i => LESSONS[i].say), ...HELLOS]) assert.ok(!/you should|you need to|calm down|cheer up/i.test(line), line);
});

test('the offline page carries every helpline', () => {
  const page = readFileSync('public/offline.html', 'utf8');
  for (const l of LINES) assert.ok(page.includes(`tel:${l.tel}`) && page.includes(l.number) && page.includes(l.name), l.name);
});
