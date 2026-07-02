import request from 'supertest';
import app from '../src/server';

describe('GET /users', () => {
  it('should return a list of users', async () => {
    const res = await request(app).get('/users');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should return 200 with empty array when there are no users', async () => {
    // DELETE all users first to reproduce the bug
    const list = await request(app).get('/users');
    for (const user of list.body) {
      await request(app).delete(`/users/${user.id}`);
    }

    const res = await request(app).get('/users');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it.todo('should support pagination via ?page=1&pageSize=2');
});

describe('GET /users/:id', () => {
  it('should return 404 for a non-existent user', async () => {
    const res = await request(app).get('/users/9999');
    expect(res.status).toBe(404);
  });

  // TODO: agregar test para usuario existente
  it.todo('should return the user when found');
});

describe('POST /users', () => {
  it('should create a user with valid data', async () => {
    const res = await request(app)
      .post('/users')
      .send({ name: 'Test User', email: 'test@example.com' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Test User', email: 'test@example.com', role: 'user' });
  });

  it('should reject a request without name', async () => {
    const res = await request(app)
      .post('/users')
      .send({ email: 'noname@example.com' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/name/i);
  });

  it('should reject a request without email', async () => {
    const res = await request(app)
      .post('/users')
      .send({ name: 'No Email' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/email/i);
  });

  it('should reject an invalid email format', async () => {
    const res = await request(app)
      .post('/users')
      .send({ name: 'Bad Email', email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/email/i);
  });

  it('should reject a duplicate email', async () => {
    const res = await request(app)
      .post('/users')
      .send({ name: 'Dup', email: 'ana@example.com' });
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
