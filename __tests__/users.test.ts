import request from 'supertest';
import app from '../src/server';

describe('GET /users', () => {
  it('should return a list of users', async () => {
    const res = await request(app).get('/users');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should return empty array when there are no users', async () => {
    // Clear all existing users
    const listRes = await request(app).get('/users');
    const existingUsers = listRes.body as Array<{ id: number }>;
    for (const user of existingUsers) {
      await request(app).delete(`/users/${user.id}`);
    }

    const res = await request(app).get('/users');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('should support pagination via ?page=1&pageSize=2', async () => {
    const res = await request(app).get('/users?page=1&pageSize=2');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeLessThanOrEqual(2);
  });
});

describe('GET /users/:id', () => {
  it('should return 404 for a non-existent user', async () => {
    const res = await request(app).get('/users/9999');
    expect(res.status).toBe(404);
  });

  it('should return the user when found', async () => {
    const res = await request(app).get('/users/1');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 1, name: 'Ana García', email: 'ana@example.com' });
  });
});

describe('POST /users', () => {
  it('should create a user with valid data', async () => {
    const res = await request(app)
      .post('/users')
      .send({ name: 'Test User', email: 'test@example.com', role: 'user' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Test User', email: 'test@example.com', role: 'user' });
    expect(res.body.id).toBeDefined();
  });

  // BUG: POST /users has no input validation
  it.failing('should reject a user without email', async () => {
    const res = await request(app).post('/users').send({ name: 'No Email' });
    expect(res.status).toBe(400);
  });

  // BUG: POST /users has no duplicate email check
  it.failing('should reject a duplicate email', async () => {
    await request(app).post('/users').send({ name: 'First', email: 'dupe@example.com' });
    const res = await request(app).post('/users').send({ name: 'Second', email: 'dupe@example.com' });
    expect(res.status).toBe(409);
  });
});

describe('GET /health', () => {
  it('should return status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
