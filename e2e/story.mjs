// One bad day, played by four people in four separate browsers. Cleans up after itself.
//   node e2e/story.mjs http://localhost:3111
import assert from 'node:assert/strict';
import { person } from './chrome.mjs';

const site = (process.argv[2] ?? 'http://localhost:3111').replace(/\/$/, '');
const shots = process.env.SHOTS;
const ok = m => console.log('ok  ', m);
const [sam, mum, dev, ana] = await Promise.all([person('Sam', site, [1280, 800]), person('Mum', site), person('Dev', site), person('Ana', site)]);
const all = [sam, mum, dev, ana];
const shot = (p, f) => (shots ? p.shot(`${shots}/${f}.png`) : null);
let erased = false;
const erase = async () => {
  await sam.go(`${site}/setup`); await sam.click('Erase everything');
  await sam.run("document.querySelector('dialog .bg-night').click()"); await sam.sees('What do your people call you'); erased = true;
};
let failed = false;
try {
  await sam.go(site); await sam.sees('One button'); await shot(sam, 'home');
  await sam.click('I need my people'); await sam.sees('Coming over, later today'); await shot(sam, 'demo'); ok('the front page demo plays');

  await sam.click('Choose my people'); await sam.sees('What do your people call you'); await sam.type('#me', 'Sam'); await sam.click('Next'); await sam.sees('Who are your people');
  for (const [name, job] of [['Mum', 'Bring food'], ['Dev', 'Stay on a call'], ['Ana', 'Come over']]) {
    if (!(await sam.text()).includes('Who would you want')) await sam.click('Add another person');
    await sam.type('form input.box', name); await sam.click(job); await sam.click(`Add ${name}`);
    await sam.until(`[...document.querySelectorAll('h2')].some(h=>h.textContent===${JSON.stringify(name)})`, name);
  }
  await sam.type('section[aria-label="Mum"] select', 'ocd'); await sam.sees('this is about OCD');
  const links = await sam.run("return Object.fromEntries([...document.querySelectorAll('section[aria-label] a[href^=\"https://wa.me\"]')].map(a=>[a.closest('section').getAttribute('aria-label'),decodeURIComponent(a.href).match(/https?:\\/\\/(?!wa\\.me)\\S+/)[0]]))");
  assert.ok(links.Mum.endsWith('#ocd') && !links.Dev.includes('#')); ok('three people added; only Mum\'s link carries a lesson');

  await Promise.all([[mum, 'Mum'], [dev, 'Dev'], [ana, 'Ana']].map(async ([p, n]) => {
    await p.go(links[n]); await p.sees('picked you'); if (p === mum) await shot(mum, 'invite'); await p.click('two-minute lesson');
    if (p === mum) { await p.sees('Comfort the person, not the fear'); await shot(mum, 'lesson'); } else assert.ok(!(await p.text()).includes('OCD'));
    await p.click('count me in'); await p.sees('one of Sam');
  }));
  ok('everyone learned something and joined');

  await mum.click('Turn on notifications'); await mum.until("/Notifications are on|be turned on/.test(document.body.innerText)", 'notifications', 70_000);
  assert.ok((await mum.text()).includes('Notifications are on'), mum.errors.join()); ok('notifications switched on');
  await sam.sees('Your button is ready'); await sam.click('Start a practice'); await sam.sees('This is a practice');
  const note = await mum.until("(async()=>{const l=await (await navigator.serviceWorker.ready).getNotifications();return l.length&&l[0].title})()", 'a notification', 60_000); ok(`notification delivered: ${note}`);
  await dev.sees('This is a practice'); await dev.click('got it'); await sam.sees('Staying on a call with you'); await sam.click('End the practice'); await sam.sees('That’s all it is'); ok('a practice run');

  await ana.click('Rest for a week'); await ana.sees('resting until');
  await sam.click('See my button'); await shot(sam, 'button'); await sam.click('I need my people'); await sam.sees('Come now'); await shot(sam, 'levels'); await sam.click('Heavy'); await sam.sees('Resting today');
  await ana.sees('Others are being asked first'); await dev.sees('heavy day'); await dev.click('I can’t today'); await dev.sees('won’t be told');
  await new Promise(r => setTimeout(r, 5000)); assert.match(await sam.text(), /dev\s*no answer yet/i); ok('a refusal looks like no answer');
  await mum.sees('Bring food'); await shot(mum, 'asked'); await mum.click('got it'); await mum.click('Stay on a call'); await sam.sees('Also staying on a call with you'); ok('an open job was picked up');

  await sam.click('It got worse'); await sam.sees('In danger right now'); assert.ok((await sam.text()).includes('Bringing food'));
  await ana.sees('needs you now'); await shot(ana, 'urgent'); await ana.click('going there'); await sam.sees('On the way to you'); await dev.sees('needs you now'); await dev.click('calling now'); await sam.sees('Calling you right now'); await new Promise(r => setTimeout(r, 900)); await shot(sam, 'wall'); ok('Come now reached everyone, and nobody went dark');
  await sam.click('That’s enough'); await sam.sees('You asked'); await mum.sees('okay for now'); await shot(mum, 'glad'); await mum.click('Glad you asked'); await mum.sees('will see that'); await sam.click('Back to my button'); await sam.sees('Glad you asked'); ok('glad you asked');

  await erase(); await mum.go(links.Mum); await mum.sees('isn’t in use'); ok('everything erased');
  const lost = await dev.run(`return Promise.all([fetch('/offline.html'),fetch('/nope'),fetch('/api/circle')]).then(r=>r.map(x=>x.status))`); assert.deepEqual(lost, [200, 404, 404]);
  for (const p of all) assert.deepEqual(p.errors.filter(e => !/Failed to load resource/.test(e)), [], `${p.name} saw errors`);
} catch (e) {
  failed = true;
  console.error('FAILED', e.message);
  if (shots) for (const p of all) await p.shot(`${shots}/failed-${p.name}.png`).catch(() => {});
  if (!erased) await erase().catch(() => {});
}
await Promise.all(all.map(p => p.close()));
process.exit(failed ? 1 : 0);
