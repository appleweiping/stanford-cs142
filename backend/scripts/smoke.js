/**
 * End-to-end smoke test that proves the whole stack runs: it boots the real
 * Express app against an in-memory MongoDB, seeds it, then drives every major
 * endpoint over real HTTP (login -> list -> detail -> photos -> upload ->
 * comment -> activity feed) and writes the captured responses to
 * results/smoke.json and results/smoke.log.
 *
 * Run:  node scripts/smoke.js       (from the backend directory)
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createApp } = require('../app');
const { seedDatabase } = require('../db/seed');

const RESULTS_DIR = path.join(__dirname, '..', '..', 'results');
fs.mkdirSync(RESULTS_DIR, { recursive: true });

const log = [];
function record(title, data) {
  const entry = { step: title, data };
  log.push(entry);
  const preview =
    typeof data === 'string' ? data : JSON.stringify(data, null, 2).split('\n').slice(0, 12).join('\n');
  // eslint-disable-next-line no-console
  console.log(`\n=== ${title} ===\n${preview}`);
  return entry;
}

// Minimal cookie-aware fetch wrapper.
function makeClient(base) {
  let cookie = '';
  return async function call(method, urlPath, { json, form } = {}) {
    const headers = {};
    if (cookie) headers.Cookie = cookie;
    let body;
    if (json) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(json);
    } else if (form) {
      body = form; // FormData
    }
    const res = await fetch(base + urlPath, { method, headers, body });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) cookie = setCookie.split(';')[0];
    const ct = res.headers.get('content-type') || '';
    const payload = ct.includes('application/json') ? await res.json() : await res.text();
    return { status: res.status, body: payload };
  };
}

async function main() {
  const mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  const counts = await seedDatabase();
  record('Seeded database', counts);

  const uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cs142-smoke-'));
  const app = createApp({ uploadDir });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;
  const api = makeClient(base);
  record('Server listening', `${base}`);

  try {
    // 1. API banner
    record('GET /api', (await api('GET', '/api')).body);

    // 2. Anonymous request is rejected
    record('GET /user/list (anonymous -> 401)', await api('GET', '/user/list'));

    // 3. Login
    const login = await api('POST', '/admin/login', { json: { login_name: 'ava', password: 'cs142' } });
    record('POST /admin/login', login);
    const meId = login.body._id;

    // 4. User list
    const list = await api('GET', '/user/list');
    record('GET /user/list', list.body);

    // 5. User detail (Sofia)
    const sofia = list.body.find((u) => u.first_name === 'Sofia');
    record('GET /user/:id (Sofia)', (await api('GET', `/user/${sofia._id}`)).body);

    // 6. Photos of Ava (with comments)
    const photos = await api('GET', `/photosOfUser/${meId}`);
    record('GET /photosOfUser/:id (Ava)', photos.body);

    // 7. Upload a new photo
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    const form = new FormData();
    form.append('uploadedphoto', new Blob([png], { type: 'image/png' }), 'smoke.png');
    const uploaded = await api('POST', '/photos/new', { form });
    record('POST /photos/new', uploaded);

    // 8. Fetch the uploaded image bytes
    const img = await fetch(`${base}/images/${uploaded.body.file_name}`);
    record('GET /images/:file (uploaded)', { status: img.status, bytes: (await img.arrayBuffer()).byteLength });

    // 9. Comment on Sofia's first photo
    const sofiaPhotos = await api('GET', `/photosOfUser/${sofia._id}`);
    const targetPhoto = sofiaPhotos.body[0];
    const comment = await api('POST', `/commentsOfPhoto/${targetPhoto._id}`, {
      json: { comment: 'Smoke-test says hello! 🌿' },
    });
    record('POST /commentsOfPhoto/:id', comment);

    // 10. Activity feed
    record('GET /admin/activities', (await api('GET', '/admin/activities')).body);

    // 11. Logout
    record('POST /admin/logout', await api('POST', '/admin/logout'));
    record('GET /user/list (after logout -> 401)', await api('GET', '/user/list'));

    // Persist evidence.
    fs.writeFileSync(path.join(RESULTS_DIR, 'smoke.json'), JSON.stringify(log, null, 2));
    const human = log
      .map((e) => `=== ${e.step} ===\n${typeof e.data === 'string' ? e.data : JSON.stringify(e.data, null, 2)}`)
      .join('\n\n');
    fs.writeFileSync(path.join(RESULTS_DIR, 'smoke.log'), `${human}\n`);
    // eslint-disable-next-line no-console
    console.log(`\nWrote evidence to ${RESULTS_DIR}\\smoke.json and smoke.log`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    await mongod.stop();
    fs.rmSync(uploadDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Smoke test failed:', err);
  process.exit(1);
});
