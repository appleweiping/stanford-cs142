const fs = require('fs');
const os = require('os');
const path = require('path');
const request = require('supertest');
const { createApp } = require('../app');
const { seedDatabase } = require('../db/seed');
const { connectMemory, disconnectMemory } = require('../test-utils/db');

let mongod;
let app;
let uploadDir;

// 1x1 transparent PNG.
const PNG_1x1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

async function loginAgent(login_name = 'ava') {
  const agent = request.agent(app);
  await agent.post('/admin/login').send({ login_name, password: 'cs142' });
  return agent;
}

beforeAll(async () => {
  mongod = await connectMemory();
  uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cs142-uploads-'));
  app = createApp({ uploadDir });
});

afterAll(async () => {
  await disconnectMemory(mongod);
  fs.rmSync(uploadDir, { recursive: true, force: true });
});

beforeEach(async () => {
  await seedDatabase();
});

describe('photos of a user', () => {
  test('GET /photosOfUser/:id returns photos with populated comment authors', async () => {
    const agent = await loginAgent();
    const list = await agent.get('/user/list');
    const ava = list.body.find((u) => u.first_name === 'Ava');
    const res = await agent.get(`/photosOfUser/${ava._id}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2); // Ava has 2 seeded photos
    const withComments = res.body.find((p) => p.comments.length > 0);
    const comment = withComments.comments[0];
    expect(comment).toHaveProperty('comment');
    expect(comment.user).toHaveProperty('first_name');
    expect(comment.user).toHaveProperty('_id');
    // comment must not expose the commenter's password material
    expect(comment.user.password_digest).toBeUndefined();
  });

  test('GET /photosOfUser/:id requires login', async () => {
    const res = await request(app).get('/photosOfUser/64b64c0000000000000000aa');
    expect(res.status).toBe(401);
  });
});

describe('uploading a photo', () => {
  test('POST /photos/new stores the file and creates a photo owned by the session user', async () => {
    const agent = await loginAgent('noah');
    const session = await agent.get('/admin/session');
    const noahId = session.body._id;

    const before = await agent.get(`/photosOfUser/${noahId}`);
    const beforeCount = before.body.length;

    const res = await agent
      .post('/photos/new')
      .attach('uploadedphoto', PNG_1x1, { filename: 'snap.png', contentType: 'image/png' });
    expect(res.status).toBe(200);
    expect(res.body.file_name).toMatch(/^photo-.*\.png$/);
    expect(res.body.user_id).toBe(noahId);

    // File actually landed on disk and is served under /images.
    expect(fs.existsSync(path.join(uploadDir, res.body.file_name))).toBe(true);
    const img = await agent.get(`/images/${res.body.file_name}`);
    expect(img.status).toBe(200);

    const after = await agent.get(`/photosOfUser/${noahId}`);
    expect(after.body.length).toBe(beforeCount + 1);
  });

  test('POST /photos/new rejects a non-image upload', async () => {
    const agent = await loginAgent();
    const res = await agent
      .post('/photos/new')
      .attach('uploadedphoto', Buffer.from('not an image'), {
        filename: 'evil.txt',
        contentType: 'text/plain',
      });
    expect(res.status).toBe(400);
  });

  test('POST /photos/new requires login', async () => {
    const res = await request(app)
      .post('/photos/new')
      .attach('uploadedphoto', PNG_1x1, { filename: 'x.png', contentType: 'image/png' });
    expect(res.status).toBe(401);
  });
});

describe('commenting on a photo', () => {
  test('POST /commentsOfPhoto/:id appends a comment authored by the session user', async () => {
    const agent = await loginAgent('malik');
    const me = await agent.get('/admin/session');
    const list = await agent.get('/user/list');
    const noah = list.body.find((u) => u.first_name === 'Noah');
    const photos = await agent.get(`/photosOfUser/${noah._id}`);
    const photoId = photos.body[0]._id;

    const res = await agent
      .post(`/commentsOfPhoto/${photoId}`)
      .send({ comment: 'Beautiful long exposure!' });
    expect(res.status).toBe(200);
    expect(res.body.comment).toBe('Beautiful long exposure!');
    expect(res.body.user._id).toBe(me.body._id);

    // The comment is now visible on the photo.
    const after = await agent.get(`/photosOfUser/${noah._id}`);
    const updated = after.body.find((p) => p._id === photoId);
    expect(updated.comments.map((c) => c.comment)).toContain('Beautiful long exposure!');
  });

  test('POST /commentsOfPhoto/:id rejects an empty comment', async () => {
    const agent = await loginAgent();
    const list = await agent.get('/user/list');
    const ava = list.body.find((u) => u.first_name === 'Ava');
    const photos = await agent.get(`/photosOfUser/${ava._id}`);
    const res = await agent
      .post(`/commentsOfPhoto/${photos.body[0]._id}`)
      .send({ comment: '   ' });
    expect(res.status).toBe(400);
  });
});
