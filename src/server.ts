import express, { NextFunction, Request, Response } from 'express';
import usersRouter from './api/users';
import authRouter from './api/auth';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/users', usersRouter);
app.use('/auth', authRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

/**
 * Global error-handling middleware.
 * In production: returns a generic message to avoid leaking internals.
 * In development: includes error details and stack trace for debugging.
 */
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);

  if (process.env.NODE_ENV === 'production') {
    res.status(500).json({ error: 'Internal server error', code: 'INTERNAL_ERROR' });
  } else {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Workshop API running on http://localhost:${PORT}`);
  });
}

export default app;
