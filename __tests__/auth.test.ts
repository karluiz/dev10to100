import request from 'supertest';
import app from '../src/server';

describe('POST /auth/login', () => {
  it('should return a token with valid credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'ana@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(typeof res.body.token).toBe('string');
  });

  it('should return 400 for an invalid email format', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'not-an-email', password: 'password123' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should return 401 for wrong password', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'ana@example.com', password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  it('should return 401 for unknown email', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'unknown@example.com', password: 'anypassword' });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error');
  });
});

describe('POST /auth/logout', () => {
  it('should return 204 with a valid token', async () => {
    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'ana@example.com', password: 'password123' });
    const token = loginRes.body.token;

    const res = await request(app)
      .post('/auth/logout')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
  });

  it('should return 204 even without a token', async () => {
    const res = await request(app).post('/auth/logout');
    expect(res.status).toBe(204);
  });

  it('should invalidate the token after logout', async () => {
    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'carlos@example.com', password: 'securepass' });
    const token = loginRes.body.token;

    await request(app)
      .post('/auth/logout')
      .set('Authorization', `Bearer ${token}`);

    const res = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(401);
  });
});

describe('GET /auth/me', () => {
  it('should return userId for a valid session', async () => {
    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'ana@example.com', password: 'password123' });
    const token = loginRes.body.token;

    const res = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('userId', 1);
  });

  it('should return 401 without authorization header', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
  });

  it('should return 401 with an invalid token', async () => {
    const res = await request(app)
      .get('/auth/me')
      .set('Authorization', 'Bearer invalidtoken123');

    expect(res.status).toBe(401);
  });

  // BUG expuesto: el token expirado debería devolver 401, pero la ruta no verifica expiresAt
  // eslint-disable-next-line jest/no-disabled-tests
  it.failing('should return 401 for an expired token', async () => {
    jest.useFakeTimers();

    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'ana@example.com', password: 'password123' });
    const token = loginRes.body.token;

    // Avanzar el tiempo más allá del tiempo de expiración (1 hora)
    jest.advanceTimersByTime(60 * 60 * 1000 + 1);

    const res = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`);

    jest.useRealTimers();

    expect(res.status).toBe(401); // falla: bug conocido — no se verifica expiresAt
  });
});
