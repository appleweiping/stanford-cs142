const request = require('supertest');
const { createApp } = require('../app');
const { seedDatabase } = require('../db/seed');
const { connectMemory, disconnectMemory } = require('../test-utils/db');
const Activity = require('../models/Activity');

let mongod;
let app;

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

describe('authentication & sessions', () => {
  test('login with valid credentials returns the user and sets a session', async () => {
    const agent = request.agent(app);
    const res = await agent.post('/admin/login').send({ login_name: 'ava', password: 'cs142' });
    expect(res.status).toBe(200);
    expect(res.body.first_name).toBe('Ava');
    expect(res.body.login_name).toBe('ava');
    // Never leak secrets.
    expect(res.body.password_digest).toBeUndefined();
    expect(res.body.salt).toBeUndefined();
    // Session now works: a protected endpoint succeeds.
    const list = await agent.get('/user/list');
    expect(list.status).toBe(200);
  });

  test('login with wrong password is rejected with 400', async () => {
    const res = await request(app)
      .post('/admin/login')
      .send({ login_name: 'ava', password: 'wrong' });
    expect(res.status).toBe(400);
  });

  test('login with unknown user is rejected with 400', async () => {
    const res = await request(app)
      .post('/admin/login')
      .send({ login_name: 'nobody', password: 'cs142' });
    expect(res.status).toBe(400);
  });

  test('protected endpoints reject anonymous requests with 401', async () => {
    const res = await request(app).get('/user/list');
    expect(res.status).toBe(401);
  });

  test('logout destroys the session', async () => {
    const agent = request.agent(app);
    await agent.post('/admin/login').send({ login_name: 'malik', password: 'cs142' });
    const out = await agent.post('/admin/logout').send({});
    expect(out.status).toBe(200);
    expect(out.body.ok).toBe(true);
    // Session is gone: protected endpoint now 401s.
    const list = await agent.get('/user/list');
    expect(list.status).toBe(401);
  });

  test('/admin/session reports the current user, or 401 when logged out', async () => {
    const agent = request.agent(app);
    const before = await agent.get('/admin/session');
    expect(before.status).toBe(401);
    await agent.post('/admin/login').send({ login_name: 'sofia', password: 'cs142' });
    const after = await agent.get('/admin/session');
    expect(after.status).toBe(200);
    expect(after.body.login_name).toBe('sofia');
  });

  test('login records a login activity', async () => {
    await Activity.deleteMany({});
    await request(app).post('/admin/login').send({ login_name: 'lena', password: 'cs142' });
    const logins = await Activity.find({ type: 'login' });
    expect(logins).toHaveLength(1);
  });
});
