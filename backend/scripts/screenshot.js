/**
 * Capture real screenshots of the running PhotoApp for the README evidence.
 *
 * Boots the in-memory MongoDB + seeded Express app serving the built SPA
 * (frontend/dist), then drives a headless system Chrome through login and the
 * main views, saving PNGs into results/.
 *
 * Requires: `npm run build` in ../frontend first, and a Chrome/Chromium on the
 * machine (path via CHROME_PATH env, else common Windows locations).
 *
 * Run:  node scripts/screenshot.js
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const puppeteer = require('puppeteer-core');
const { createApp } = require('../app');
const { seedDatabase } = require('../db/seed');

const RESULTS_DIR = path.join(__dirname, '..', '..', 'results');
fs.mkdirSync(RESULTS_DIR, { recursive: true });

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);

function findChrome() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No Chrome/Edge found. Set CHROME_PATH to a Chromium binary.');
}

async function main() {
  const distIndex = path.join(__dirname, '..', '..', 'frontend', 'dist', 'index.html');
  if (!fs.existsSync(distIndex)) {
    throw new Error('frontend/dist not found — run `npm run build` in frontend first.');
  }

  const mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedDatabase();

  const uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cs142-shot-'));
  const app = createApp({ uploadDir });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--window-size=1366,900'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 900 });

    // 1. Login screen.
    await page.goto(`${base}/login`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('input[aria-label="login name"]');
    await page.screenshot({ path: path.join(RESULTS_DIR, 'screenshot-1-login.png') });

    // 2. Log in.
    await page.type('input[aria-label="login name"]', 'ava');
    await page.type('input[aria-label="password"]', 'cs142');
    await page.click('button[type="submit"]');
    await page.waitForFunction(
      () => document.body.innerText.includes('Recent Activity'),
      { timeout: 15000 }
    );
    await new Promise((r) => setTimeout(r, 600)); // let images settle
    await page.screenshot({ path: path.join(RESULTS_DIR, 'screenshot-2-home-activity.png') });

    // 3. Open a user's photos (Ava has photos + comments). Resolve Ava's id
    //    from the API, then deep-link to the photos route (the session cookie
    //    carries through the fresh SPA load).
    const avaId = await page.evaluate(async () => {
      const list = await fetch('/user/list', { credentials: 'include' }).then((r) => r.json());
      const ava = list.find((u) => u.first_name === 'Ava');
      return ava && ava._id;
    });
    await page.goto(`${base}/users/${avaId}/photos`, { waitUntil: 'networkidle0' });
    await page.waitForFunction(() => document.body.innerText.includes('Comments ('), {
      timeout: 15000,
    });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(RESULTS_DIR, 'screenshot-3-user-photos.png'),
      fullPage: true,
    });

    // eslint-disable-next-line no-console
    console.log('Saved screenshots to', RESULTS_DIR);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    await mongod.stop();
    fs.rmSync(uploadDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Screenshot capture failed:', err);
  process.exit(1);
});
