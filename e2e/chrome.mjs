// Drives a real, separate Chrome per person over its debugging port. No libraries needed.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const CHROME = process.env.CHROME ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(existsSync);
const pause = ms => new Promise(r => setTimeout(r, ms));

export async function person(name, origin, [width, height] = [375, 812]) {
  const dir = mkdtempSync(path.join(tmpdir(), 'mindwell-e2e-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise(r => { let out = ''; chrome.stderr.on('data', d => { out += d; const m = /ws:\/\/\S+/.exec(out); if (m) r(m[0]); }); });
  const socket = new WebSocket(address);
  await new Promise(r => { socket.onopen = r; });
  let id = 0;
  const waiting = new Map();
  const errors = [];
  let page;
  socket.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { const [ok, no] = waiting.get(m.id); waiting.delete(m.id); if (m.error) no(new Error(m.error.message)); else ok(m.result); return; }
    if (m.sessionId !== page) return;
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 200));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 200));
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, [ok, no]); socket.send(JSON.stringify({ id, method, params, sessionId })); });
  await send('Browser.grantPermissions', { origin, permissions: ['notifications', 'clipboardReadWrite', 'clipboardSanitizedWrite'] });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  page = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  const tell = (m, p) => send(m, p, page);
  for (const m of ['Page.enable', 'Runtime.enable', 'Network.enable']) await tell(m);
  await tell('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });

  const run = async code => {
    const r = await tell('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(`${name}: ${r.exceptionDetails.exception?.description}`);
    return r.result.value;
  };
  const until = async (test, what, ms = 25_000) => {
    for (const start = Date.now(); ;) {
      const v = await run(`return (${test})`).catch(() => null);
      if (v) return v;
      if (Date.now() - start > ms) throw new Error(`${name} waited for ${what}. The page says: ${(await run('return document.body.innerText')).slice(0, 300)}`);
      await pause(120);
    }
  };
  return {
    name, errors, run, until, send, tell,
    text: () => run('return document.body.innerText'),
    sees: t => until(`document.body.innerText.toLowerCase().includes(${JSON.stringify(t.toLowerCase())})`, `"${t}"`),
    async go(url) { await tell('Page.navigate', { url }); await until("document.readyState==='complete'&&location.href!=='about:blank'", url); await pause(400); },
    async click(t) {
      await until(`(()=>{const e=[...document.querySelectorAll('button,a,summary,label')].find(b=>b.innerText?.replace(/\\s+/g,' ').trim().toLowerCase().includes(${JSON.stringify(t.toLowerCase())})&&!b.disabled&&b.offsetParent);if(!e)return false;e.click();return true})()`, `the button "${t}"`);
      await pause(250);
    },
    type: (selector, value) => run(`const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(e.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}));await new Promise(r=>setTimeout(r,150))`),
    async shot(file) { writeFileSync(file, Buffer.from((await tell('Page.captureScreenshot', { format: 'png' })).data, 'base64')); },
    async close() { await send('Browser.close').catch(() => {}); await pause(400); try { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch { /* Windows may still hold it; it is in the temp folder */ } },
  };
}
