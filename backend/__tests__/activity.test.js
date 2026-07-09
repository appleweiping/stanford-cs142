const request = require('supertest');
const { createApp } = require('../app');
const { seedDatabase } = require('../db/seed');
const { connectMemory, disconnectMemory } = require('../test-utils/db');

let mongod;
let app;

async function loginAgent(login_name = 'ava') {
  const agent = request.agent(app);
  await agent.post('/admin/login').send({ login_name, password: 'cs142' });
  return agent;
}

beforeAll(async () => {
  mongod = await connectMemory();
  app = createApp();
});

afterAll(async () => {
  await disconnectMemory(mongod);
});

beforeEach(async () => {
  await seedDatabase();
});

describe('activity feed', () => {
  test('GET /admin/activities returns the five most recent activities, newest first', async () => {
    const agent = await loginAgent();
    const res = await agent.get('/admin/activities');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(5);
    // strictly non-increasing timestamps
    const times = res.body.map((a) => new Date(a.date_time).getTime());
    for (let i = 1; i < times.length; i += 1) {
      expect(times[i - 1]).toBeGreaterThanOrEqual(times[i]);
    }
    // each entry names the acting user and has a known type
    const validTypes = ['register', 'login', 'logout', 'photo_upload', 'comment'];
    res.body.forEach((a) => {
      expect(validTypes).toContain(a.type);
      expect(a.user).toHaveProperty('first_name');
    });
  });

  test('a fresh upload appears at the top of the feed with its file name', async () => {
    const agent = await loginAgent('lena');
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    const upload = await agent
      .post('/photos/new')
      .attach('uploadedphoto', png, { filename: 'newest.png', contentType: 'image/png' });
    expect(upload.status).toBe(200);

    const feed = await agent.get('/admin/activities');
    expect(feed.body[0].type).toBe('photo_upload');
    expect(feed.body[0].file_name).toBe(upload.body.file_name);
    expect(feed.body[0].user.first_name).toBe('Lena');
  });

  test('the activities feed requires login', async () => {
    const res = await request(app).get('/admin/activities');
    expect(res.status).toBe(401);
  });
});
