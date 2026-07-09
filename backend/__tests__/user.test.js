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

describe('user list & detail', () => {
  test('GET /user/list returns id + names for all seeded users', async () => {
    const agent = await loginAgent();
    const res = await agent.get('/user/list');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(5);
    const first = res.body[0];
    expect(first).toHaveProperty('_id');
    expect(first).toHaveProperty('first_name');
    expect(first).toHaveProperty('last_name');
    // list view must not include profile bio / password material
    expect(first.description).toBeUndefined();
    expect(first.password_digest).toBeUndefined();
  });

  test('GET /user/:id returns a full profile', async () => {
    const agent = await loginAgent();
    const list = await agent.get('/user/list');
    const target = list.body.find((u) => u.first_name === 'Sofia');
    const res = await agent.get(`/user/${target._id}`);
    expect(res.status).toBe(200);
    expect(res.body.last_name).toBe('Ramirez');
    expect(res.body.occupation).toBe('Botanist');
    expect(res.body.location).toBe('Medellín, Colombia');
    expect(res.body.salt).toBeUndefined();
  });

  test('GET /user/:id with an invalid id returns 400', async () => {
    const agent = await loginAgent();
    const res = await agent.get('/user/not-an-object-id');
    expect(res.status).toBe(400);
  });

  test('GET /user/:id for a missing user returns 404', async () => {
    const agent = await loginAgent();
    const res = await agent.get('/user/64b64c0000000000000000aa');
    expect(res.status).toBe(404);
  });
});

describe('user registration', () => {
  test('POST /user creates a new user that can then log in', async () => {
    const res = await request(app).post('/user').send({
      login_name: 'kai',
      password: 'pw12345',
      first_name: 'Kai',
      last_name: 'Andersen',
      location: 'Oslo, Norway',
      description: 'Aurora chaser',
      occupation: 'Meteorologist',
    });
    expect(res.status).toBe(200);
    expect(res.body.login_name).toBe('kai');
    expect(res.body.password_digest).toBeUndefined();

    // The new account works for login.
    const agent = request.agent(app);
    const login = await agent.post('/admin/login').send({ login_name: 'kai', password: 'pw12345' });
    expect(login.status).toBe(200);

    // And it now appears in the user list (6 total).
    const list = await agent.get('/user/list');
    expect(list.body).toHaveLength(6);
  });

  test('POST /user rejects a duplicate login_name', async () => {
    const res = await request(app).post('/user').send({
      login_name: 'ava',
      password: 'whatever',
      first_name: 'Ava',
      last_name: 'Two',
    });
    expect(res.status).toBe(400);
  });

  test('POST /user rejects missing required fields', async () => {
    const res = await request(app).post('/user').send({ login_name: 'x', password: 'y' });
    expect(res.status).toBe(400);
  });
});
