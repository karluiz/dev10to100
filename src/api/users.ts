import express from 'express';
import { getPage, validateEmail, isNonEmptyString } from '../utils';
import { sessions } from '../sessions';

const router = express.Router();

// In-memory "database" for the workshop
export const users = [
  { id: 1, name: 'Ana García', email: 'ana@example.com', role: 'admin' },
  { id: 2, name: 'Carlos López', email: 'carlos@example.com', role: 'user' },
  { id: 3, name: 'María Rodríguez', email: 'maria@sub.example.com', role: 'user' },
];

let nextId = 4;

/**
 * GET /users
 * Returns a paginated list of users.
 */
router.get('/', (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 10;

  const paginated = getPage(users, page, pageSize);
  res.json(paginated);
});

/**
 * GET /users/:id
 */
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const user = users.find(u => u.id === id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
});

/**
 * POST /users
 * @returns 201 con el usuario creado
 * @returns 400 si faltan campos requeridos o el email es inválido
 * @returns 409 si el email ya está en uso
 * @returns 500 en caso de error inesperado
 */
router.post('/', (req, res) => {
  try {
    const { name, email, role } = req.body;

    if (!isNonEmptyString(name)) {
      return res.status(400).json({ error: 'Field "name" is required' });
    }

    if (!isNonEmptyString(email)) {
      return res.status(400).json({ error: 'Field "email" is required' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    if (users.some(u => u.email === email)) {
      return res.status(409).json({ error: 'Email already in use' });
    }

    const newUser = { id: nextId++, name, email, role: role || 'user' };
    users.push(newUser);

    res.status(201).json(newUser);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /users/:id
 * Requires a valid session token.
 */
router.delete('/:id', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token || !sessions[token]) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const id = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  users.splice(index, 1);
  res.status(204).send();
});

export default router;
