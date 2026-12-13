#!/usr/bin/env node
// Scrolltide scrollshot checkpoint verifier
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { basename, dirname, extname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? fallback : argv[i + 1];
};
const SWITCHES = new Set(['--reduced']);
const positional = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--') && !SWITCHES.has(argv[i - 1])));
const target = positional[0];
if (!target) process.exit(2);

const outDir = resolve(positional[1] ?? 'shots');
const stops = flag('stops', '0,25,50,75,100').split(',').map(Number).filter((n) => n >= 0 && n <= 100);
const wait = Number(flag('wait', 700));
const settle = Number(flag('settle', 1200));
const only = flag('only', '');
const reduced = argv.includes('--reduced');

const VIEWS = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false },
  { name: 'mobile', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
].filter((v) => !only || v.name === only);

async function loadChromium() {
  const bases = [join(process.cwd(), 'noop.js'), import.meta.url];
  for (const base of bases) {
    for (const name of ['playwright', 'playwright-core']) {
      try {
        const mod = await import(pathToFileURL(createRequire(base).resolve(name)).href);
        const chromium = mod.chromium ?? mod.default?.chromium;
        if (chromium) return chromium;
      } catch {}
    }
  }
  return null;
}

async function launch(chromium) {
  const attempts = [
    { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-setuid-sandbox'] },
    { channel: 'chrome', args: ['--no-sandbox'] },
    {},
  ];
  let last;
  for (const opts of attempts) {
    try {
      return await chromium.launch(opts);
    } catch (e) {
      last = e;
    }
  }
  throw last;
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

function serve(root) {
  const base = resolve(root);
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    let file = resolve(base, '.' + path);
    if (file !== base && !file.startsWith(base + sep)) return res.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file) && !extname(path)) file = join(base, 'index.html');
    if (!existsSync(file)) return res.writeHead(404).end();
    const size = statSync(file).size;
    const type = TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': size });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

async function resolveTarget(t) {
  if (/^https?:\/\//.test(t)) return { url: t, server: null };
  const p = resolve(t);
  const isDir = statSync(p).isDirectory();
  const server = await serve(isDir ? p : dirname(p));
  const { port } = server.address();
  return { url: `http://127.0.0.1:${port}/${isDir ? '' : encodeURIComponent(basename(p))}`, server };
}

const pad = (n) => String(n).padStart(3, '0');
const sha = (buf) => createHash('sha1').update(buf).digest('hex');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function scrollTo(page, y) {
  await page.evaluate(async (to) => {
    const from = window.scrollY;
    const steps = Math.max(1, Math.min(50, Math.ceil(Math.abs(to - from) / (innerHeight * 0.5))));
    for (let i = 1; i <= steps; i++) {
      window.scrollTo(0, from + ((to - from) * i) / steps);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
  }, y);
}

const PROBE_SIDEWAYS = () => {
  const y = window.scrollY;
  window.scrollTo(99999, y);
  const canScrollX = window.scrollX > 0;
  window.scrollTo(0, y);
  if (!canScrollX) return { sideways: false, culprits: [] };
  const vw = document.documentElement.clientWidth;
  const culprits = [...document.querySelectorAll('body *')]
    .filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.right > vw + 1 && getComputedStyle(el).position !== 'fixed';
    })
    .slice(0, 6)
    .map((el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} (${Math.round(el.getBoundingClientRect().right)}px / ${vw}px)`);
  return { sideways: true, culprits };
};

const PROBE_PAGE = () => {
  const family = (f) => f.family.replace(/["']/g, '');
  const loadedFonts = [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map(family))];
  const h1 = document.querySelector('h1');
  const h1Font = h1 ? getComputedStyle(h1).fontFamily.split(',')[0].replace(/["']/g, '').trim() : null;
  return {
    title: document.title,
    screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1),
    ground: { html: getComputedStyle(document.documentElement).backgroundColor, body: getComputedStyle(document.body).backgroundColor },
    loadedFonts,
    h1: h1 ? { text: h1.textContent.trim().replace(/\s+/g, ' ').slice(0, 80), font: h1Font } : null,
    brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && (i.currentSrc || i.src)).map((i) => (i.currentSrc || i.src).slice(-120)),
  };
};

async function run(browser, url, view, { stopsFor, motion, label }) {
  const context = await browser.newContext({
    viewport: view.viewport, isMobile: view.isMobile, hasTouch: view.hasTouch,
    deviceScaleFactor: 1, reducedMotion: motion,
  });
  const page = await context.newPage();
  const log = { consoleErrors: [], pageErrors: [], failedRequests: [], httpErrors: [] };
  const favicon = (u) => /\/favicon\.ico(\?|$)/.test(u ?? '');
  page.on('console', (m) => m.type() === 'error' && !favicon(m.location()?.url) && log.consoleErrors.push(m.text().slice(0, 300)));
  page.on('pageerror', (e) => log.pageErrors.push(String(e.message).slice(0, 300)));
  page.on('requestfailed', (r) => {
    const why = r.failure()?.errorText ?? 'failed';
    if (!why.includes('ERR_ABORTED') && !favicon(r.url()) && !r.url().includes('fonts.g')) {
      log.failedRequests.push(`${why} ${r.url().slice(0, 160)}`);
    }
  });
  page.on('response', (r) => r.status() >= 400 && !favicon(r.url()) && log.httpErrors.push(`${r.status()} ${r.url().slice(0, 160)}`));

  const shots = [];
  await page.goto(url, { waitUntil: 'commit', timeout: 45000 });
  if (view.name === 'desktop' && motion === 'no-preference') {
    await pause(300);
    const file = join(outDir, 'desktop-first-paint.png');
    await page.screenshot({ path: file }).catch(() => {});
    shots.push({ stop: 'first paint', file });
  }
  await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
  await page.evaluate(() => document.fonts?.ready).catch(() => {});
  await pause(settle);

  const max = await page.evaluate(() => Math.max(0, document.documentElement.scrollHeight - innerHeight));
  let previous = null;
  for (const s of stopsFor) {
    const y = Math.round((max * s) / 100);
    await scrollTo(page, y);
    await pause(wait);
    const at = await page.evaluate(() => window.scrollY);
    const file = join(outDir, `${label}-${pad(s)}.png`);
    const buf = await page.screenshot({ path: file });
    const hash = sha(buf);
    shots.push({ stop: `${s}%`, file, scrollY: at, sameAsPrevious: previous !== null && hash === previous });
    previous = hash;
  }

  const sideways = await page.evaluate(PROBE_SIDEWAYS);
  const probe = await page.evaluate(PROBE_PAGE);
  await context.close();
  return { viewport: `${view.viewport.width}x${view.viewport.height}`, motion, shots, sideways, ...probe, ...log };
}

const chromium = await loadChromium();
mkdirSync(outDir, { recursive: true });
const { url, server } = await resolveTarget(target);
const browser = await launch(chromium);
const report = { target, url, stops, views: {} };
try {
  for (const view of VIEWS) report.views[view.name] = await run(browser, url, view, { stopsFor: stops, motion: 'no-preference', label: view.name });
  if (reduced) report.views.reduced = await run(browser, url, VIEWS[0], { stopsFor: [0, 50, 100], motion: 'reduce', label: 'reduced' });
} finally {
  await browser.close();
  server?.close();
}
writeFileSync(join(outDir, 'report.json'), JSON.stringify(report, null, 2));

const blocking = [];
for (const [name, v] of Object.entries(report.views)) {
  if (v.pageErrors.length) blocking.push(`[${name}] pageErrors: ${v.pageErrors[0]}`);
  if (v.consoleErrors.length) blocking.push(`[${name}] consoleErrors: ${v.consoleErrors[0]}`);
  if (v.failedRequests.length) blocking.push(`[${name}] failedRequests: ${v.failedRequests[0]}`);
  if (v.httpErrors.length) blocking.push(`[${name}] httpErrors: ${v.httpErrors[0]}`);
  if (v.brokenImages.length) blocking.push(`[${name}] brokenImages: ${v.brokenImages[0]}`);
  if (v.sideways.sideways) blocking.push(`[${name}] sideways scroll: ${v.sideways.culprits.join('; ')}`);
}
console.log(JSON.stringify({ screens: report.views.desktop?.screens, h1: report.views.desktop?.h1, blocking }, null, 2));
process.exit(blocking.length ? 1 : 0);
