import webpush from 'web-push';
import { activePress, dropPush, dueNow, type Circle, type Subscription } from '../lib/circle.ts';
import { helloDue } from '../lib/hello.ts';
import { store } from './store.ts';

/** Where the notification services can find out who is sending. */
const CONTACT = 'https://github.com/patelhashilkumar/mentalhealth';

export type Note = { title: string; body: string; url: string; tag: string; urgent?: boolean };
type Send = (s: Subscription, n: Note) => Promise<'ok' | 'gone' | 'failed'>;

/** Only the phone makers' own notification services. Anything else could aim our server at a private address. */
export function isPushService(endpoint: string): boolean {
  try {
    const u = new URL(endpoint);
    return u.protocol === 'https:' && !u.port && !u.username
      && /^(fcm\.googleapis\.com|web\.push\.apple\.com|[\w.-]+\.push\.apple\.com|[\w.-]+\.push\.services\.mozilla\.com|[\w.-]+\.notify\.windows\.com)$/.test(u.hostname);
  } catch {
    return false;
  }
}

export const pushKeys = async () => (await store()).setting('push', () => webpush.generateVAPIDKeys());

const deliver: Send = async (s, n) => {
  const keys = await pushKeys();
  try {
    await webpush.sendNotification(s, JSON.stringify(n), {
      TTL: n.urgent ? 3600 : 86_400,
      urgency: n.urgent ? 'high' : 'normal',
      timeout: 10_000,
      vapidDetails: { subject: CONTACT, publicKey: keys.publicKey, privateKey: keys.privateKey },
    });
    return 'ok';
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode;
    if (code === 404 || code === 410) return 'gone';
    console.error('Notification failed:', code ?? (e as Error).message);
    return 'failed';
  }
};

// Lock screens are public. These never name an illness, a job or a level.
const forHelper = (c: Circle): Note => {
  const p = c.presses[0];
  const base = { url: `/helping/${c.id}`, tag: `day-${c.id}` };
  if (p.practice) return { ...base, title: `A practice from ${c.name}`, body: `${c.name} is okay. Tap to try it out.` };
  if (p.level === 'now') return { ...base, title: `${c.name} needs you now`, body: 'Open this straight away.', urgent: true };
  return { ...base, title: `${c.name} could use you today`, body: 'Tap to see how you can help.', urgent: true };
};

type Job = { to: Subscription; note: Note };

/** Tries again after a stumble. A missed notification can mean somebody waits alone. */
async function persist(j: Job, send: Send) {
  for (const wait of [1000, 3000]) {
    const result = await send(j.to, j.note);
    if (result !== 'failed') return result;
    await new Promise(r => setTimeout(r, wait * RETRY.scale));
  }
  return send(j.to, j.note);
}
/** Tests set this to zero so they need not wait. */
export const RETRY = { scale: 1 };

async function sendAll(id: string, jobs: Job[], send: Send) {
  const gone = (await Promise.all(jobs.map(async j => ((await persist(j, send)) === 'gone' ? j.to.endpoint : null)))).filter(x => x !== null);
  if (gone.length) await (await store()).update(id, c => gone.forEach(e => dropPush(c, e)));
}

/** Tells everyone who should know by now and has not been told. Safe to call as often as you like. */
export async function tellHelpers(id: string, now = Date.now(), send: Send = deliver) {
  const s = await store();
  const before = await s.read(id);
  if (!before || !dueNow(before, now).length) return;
  const jobs = await s.update(id, c => {
    const press = activePress(c, now);
    const due = dueNow(c, now);
    if (!press) return [];
    // Marked before sending: two requests at once must not both ring somebody's phone.
    press.notified = [...(press.notified ?? []), ...due];
    return c.people.filter(p => due.includes(p.id)).flatMap(p => (p.push ?? []).map(to => ({ to, note: forHelper(c) })));
  });
  await sendAll(id, jobs ?? [], send);
}

export async function tellOwner(id: string, helper: string, send: Send = deliver) {
  const c = await (await store()).read(id);
  if (!c?.push?.length) return;
  await sendAll(id, c.push.map(to => ({ to, note: { title: `${helper} has got you`, body: 'Tap to see.', url: '/now', tag: `yes-${id}`, urgent: true } })), send);
}

/** Nudges people to say hello, once for each hello. */
export async function nudgeHellos(id: string, now = Date.now(), send: Send = deliver) {
  const s = await store();
  const before = await s.read(id);
  const wants = (c: Circle) => (activePress(c, now) ? [] : c.people.filter(p => {
    const due = helloDue(c, p, now);
    return due && due.step > (p.hello?.nudged ?? -1);
  }));
  if (!before || !wants(before).length) return;
  const jobs = await s.update(id, c => wants(c).flatMap(p => {
    p.hello = { ...p.hello, nudged: helloDue(c, p, now)?.step };
    return (p.push ?? []).map(to => ({ to, note: { title: `Say hello to ${c.name}?`, body: 'One tap, no reply needed.', url: `/helping/${c.id}`, tag: `hello-${c.id}` } }));
  }));
  await sendAll(id, jobs ?? [], send);
}

/** Looks after every group that is due. Saving works out when each one is due next. */
export async function sweep(now = Date.now(), send: Send = deliver) {
  const s = await store();
  for (const id of await s.due(now)) {
    try {
      await tellHelpers(id, now, send);
      await nudgeHellos(id, now, send);
      await s.update(id, () => undefined);
    } catch (e) {
      console.error('Sweep failed for one group:', (e as Error).message);
    }
  }
}
