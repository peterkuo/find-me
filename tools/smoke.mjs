import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { isAllowedPreviewFile } from './preview.mjs';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

async function checkRemoteUrl(baseUrl) {
  const expected = readFileSync(new URL('../version.js', import.meta.url), 'utf8').match(/RELEASE\s*=\s*'([^']+)'/)?.[1] || '';
  const target = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const [home, ver, offline] = await Promise.all([
    fetch(target),
    fetch(target + 'version.js'),
    fetch(target + 'offline.html')
  ]);
  const issues = [];
  if (!home.ok) issues.push(`index HTTP ${home.status}`);
  if (!ver.ok) issues.push(`version.js HTTP ${ver.status}`);
  if (!offline.ok) issues.push(`offline.html HTTP ${offline.status}`);
  const verText = ver.ok ? await ver.text() : '';
  if (expected && !verText.includes(expected)) issues.push(`version mismatch: expected ${expected}`);
  if (issues.length) {
    console.error('FAIL pages-smoke:', issues.join('; '));
    process.exit(1);
  }
  console.log(`PASS pages-smoke: ${target} (${expected || 'ok'}, index/version/offline 200)`);
}

async function runBrowserSmoke() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('FAIL smoke: playwright not installed. Run inside GitHub Actions or install playwright.');
    process.exit(1);
  }

  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (isAllowedPreviewFile(file)) {
      try {
        const data = await readFile(new URL('../' + file, import.meta.url));
        res.writeHead(200, { 'Content-Type': types[extname(file)] || 'text/plain; charset=utf-8' });
        res.end(data);
        return;
      } catch { /* fallthrough 404 */ }
    }
    res.writeHead(404).end();
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/`;
  const browser = await playwright.chromium.launch();
  const failures = [];
  const viewports = [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 }
  ];

  try {
    for (const vp of viewports) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, permissions: ['clipboard-read', 'clipboard-write'] });
      const page = await context.newPage();
      page.on('console', msg => { if (msg.type() === 'error') failures.push(`[${vp.name}] console.error: ${msg.text()}`); });
      page.on('pageerror', err => failures.push(`[${vp.name}] pageerror: ${err.message}`));
      page.on('response', res => { if (res.status() >= 400 && !res.url().includes('goatcounter')) failures.push(`[${vp.name}] HTTP ${res.status()}: ${res.url()}`); });
      await page.goto(url, { waitUntil: 'networkidle' });

      const layout = await page.evaluate(() => {
        const send = document.getElementById('send')?.getBoundingClientRect();
        const find = document.getElementById('find')?.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          sendOk: Boolean(send && send.width >= 44 && send.height >= 44 && send.bottom <= window.innerHeight + 2),
          findOk: Boolean(find && find.width >= 44 && find.height >= 44 && find.bottom <= window.innerHeight + 2)
        };
      });
      if (layout.overflow) failures.push(`[${vp.name}] horizontal overflow detected`);
      if (!layout.sendOk || !layout.findOk) failures.push(`[${vp.name}] home primary buttons invalid: ${JSON.stringify(layout)}`);

      // Open help via '?' shortcut, verify R053 share button, close via Esc
      await page.keyboard.press('?');
      const shareVisible = await page.evaluate(() => {
        const dialog = document.querySelector('dialog');
        const btn = document.getElementById('shareApp')?.getBoundingClientRect();
        return Boolean(dialog?.open && btn && btn.width >= 44 && btn.height >= 44);
      });
      if (!shareVisible) failures.push(`[${vp.name}] R053 #shareApp missing or undersized inside Help dialog`);
      await page.keyboard.press('Escape');

      // Core preset point flow
      await page.click('#send');
      await page.fill('#pickInput', '25.0330, 121.5654');
      await page.fill('#pickName', 'Taipei 101');
      await page.click('#createPoint');
      const sentOk = await page.evaluate(() => document.body.dataset.screen === 'sent' && document.getElementById('qr').width > 100);
      if (!sentOk) failures.push(`[${vp.name}] preset meeting point flow failed`);

      // Corrupted JSON localStorage graceful recovery & valid schemaVersion persistence
      await page.evaluate(() => localStorage.setItem('webFindMe.language', '{broken'));
      await page.reload({ waitUntil: 'networkidle' });
      const recovered = await page.evaluate(() => document.body.dataset.screen === 'home');
      if (!recovered) failures.push(`[${vp.name}] corrupted localStorage recovery failed`);

      await page.selectOption('#language', 'zh-TW');
      await page.reload({ waitUntil: 'networkidle' });
      const langOk = await page.evaluate(() => {
        const raw = localStorage.getItem('webFindMe.language');
        const parsed = raw ? JSON.parse(raw) : null;
        return document.documentElement.lang === 'zh-TW' && parsed?.schemaVersion === 1 && parsed?.language === 'zh-TW';
      });
      if (!langOk) failures.push(`[${vp.name}] localStorage schemaVersion language persistence failed`);

      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length) {
    console.error(`FAIL smoke (${failures.length} issues):\n` + failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS smoke: desktop(1280x800) + mobile(390x844), 0 console/pageerror, 0 HTTP>=400, 0 overflow, R053/core/storage PASS');
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
