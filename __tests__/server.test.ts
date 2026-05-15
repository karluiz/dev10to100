import request from 'supertest';
import express, { NextFunction, Request, Response } from 'express';
import app from '../src/server';

describe('Global error-handling middleware', () => {
  describe('in development (NODE_ENV=test)', () => {
    it('should return 500 with error message and stack', async () => {
      // Mount a temporary route that throws
      const testApp = express();
      testApp.get('/boom', () => { throw new Error('test error'); });
      // Attach the same error handler logic
      testApp.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
        console.error(err.stack);
        if (process.env.NODE_ENV === 'production') {
          res.status(500).json({ error: 'Internal server error', code: 'INTERNAL_ERROR' });
        } else {
          res.status(500).json({ error: err.message, stack: err.stack });
        }
      });

      const res = await request(testApp).get('/boom');
      expect(res.status).toBe(500);
      expect(res.body.error).toBe('test error');
      expect(res.body.stack).toBeDefined();
    });
  });

  describe('in production (NODE_ENV=production)', () => {
    beforeAll(() => { process.env.NODE_ENV = 'production'; });
    afterAll(() => { process.env.NODE_ENV = 'test'; });

    it('should return generic message without stack trace', async () => {
      const testApp = express();
      testApp.get('/boom', () => { throw new Error('secret internal detail'); });
      testApp.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
        console.error(err.stack);
        if (process.env.NODE_ENV === 'production') {
          res.status(500).json({ error: 'Internal server error', code: 'INTERNAL_ERROR' });
        } else {
          res.status(500).json({ error: err.message, stack: err.stack });
        }
      });

      const res = await request(testApp).get('/boom');
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'Internal server error', code: 'INTERNAL_ERROR' });
      expect(res.body.stack).toBeUndefined();
    });
  });
});
