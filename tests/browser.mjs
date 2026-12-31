// Minimal Chrome DevTools driver (no dependencies). Needs Node 22+ and Google Chrome.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch(base) {
  const profile = mkdtempSync(join(tmpdir(), 'atlas-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--blink-settings=primaryPointerType=4,availablePointerTypes=4', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 150 && !(existsSync(portFile) && readFileSync(portFile, 'utf8').includes('\n')); i++) await sleep(100);
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const waiting = new Map();
  const errors = [];
  let loaded = null;
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.reject(new Error(m.error.message)) : w.resolve(m.result); return; }
    if (m.method === 'Page.loadEventFired') loaded?.();
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(m.params.args.map((a) => a.value || a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(`${m.params.entry.text} ${m.params.entry.url || ''}`);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { waiting.set(++id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  // Tests must never deliver real email: intercept the form service and record the payload.
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const real = window.fetch; window.fetch = (url, opts) => { if (!String(url).includes('script.google.com')) return real(url, opts); sessionStorage.setItem('sent', opts.body); return Promise.resolve(new Response(JSON.stringify({ success: !sessionStorage.getItem('failSend'), acknowledged: true }))); }; })()` });

  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const waitFor = async (expression, label = expression) => {
    for (let i = 0; i < 80; i++) { if (await evaluate(`Boolean(${expression})`).catch(() => false)) return; await sleep(75); }
    throw new Error(`Timed out waiting for: ${label}`);
  };
  const settle = async () => { await sleep(120); await waitFor("document.readyState === 'complete' && !document.querySelector('#app .loading')", 'page ready'); await sleep(120); };
  const goto = async (path) => {
    const done = new Promise((r) => { loaded = r; });
    await send('Page.navigate', { url: base + path });
    await Promise.race([done, sleep(8000)]);
    await settle();
  };
  const viewport = async (width, height = 900) => {
    const mobile = width < 900;
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    await send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
  };
  // Real mouse click; fails if the element is hidden or covered by something else.
  const click = async (selector, text) => {
    const find = `[...document.querySelectorAll(${JSON.stringify(selector)})].find(e => ${text ? `e.textContent.trim().includes(${JSON.stringify(text)}) && ` : ''}e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')`;
    await waitFor(find, `${selector} ${text || ''}`);
    const at = await evaluate(`(() => { const e = ${find}; e.scrollIntoView({block:'center', inline:'center', behavior:'instant'}); const r = e.getClientRects()[0]; const x = r.x + r.width/2, y = r.y + r.height/2; const hit = document.elementFromPoint(x, y); return { x, y, ok: hit === e || e.contains(hit) || (e.labels && [...e.labels].some(l => l.contains(hit))), hit: hit && hit.outerHTML.slice(0, 120) }; })()`);
    if (!at.ok) throw new Error(`${selector} ${text || ''} is covered by ${at.hit}`);
    for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1 });
    await settle();
  };
  // Set a value the way a user edit would (input + change events).
  const fill = async (selector, value) => {
    await waitFor(`document.querySelector(${JSON.stringify(selector)})`, selector);
    await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.value = ${JSON.stringify(String(value))}; e.dispatchEvent(new Event('input', {bubbles:true})); e.dispatchEvent(new Event('change', {bubbles:true})); })()`);
    await sleep(40);
  };
  const type = async (text) => { for (const ch of text) await send('Input.insertText', { text: ch }); await sleep(80); };
  const key = async (name, code) => { for (const t of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type: t, key: name, code: name, windowsVirtualKeyCode: code, ...(name === 'Enter' && t === 'keyDown' ? { text: '\r' } : {}) }); await settle(); };
  const text = (selector = 'body') => evaluate(`document.querySelector(${JSON.stringify(selector)})?.innerText || ''`);
  const screenshot = async (file, full = false) => {
    let clip;
    if (full) { const h = await evaluate('document.documentElement.scrollHeight'); const w = await evaluate('innerWidth'); clip = { x: 0, y: 0, width: w, height: Math.min(h, 12000), scale: 1 }; await evaluate(`Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode().catch(()=>{}); }))`); await sleep(400); }
    const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70, ...(clip ? { clip, captureBeyondViewport: true } : {}) });
    writeFileSync(file, Buffer.from(r.data, 'base64'));
  };
  const close = async () => { ws.close(); proc.kill(); await sleep(400); rmSync(profile, { recursive: true, force: true, maxRetries: 3 }); };
  return { goto, click, fill, type, key, text, evaluate, waitFor, viewport, screenshot, errors, settle, close, sleep };
}
