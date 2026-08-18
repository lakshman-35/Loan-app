import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../utils/helpers.js';
import { db } from '../db/index.js';

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = (header.startsWith('Bearer ') ? header.slice(7) : null) || req.query.token;
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Missing authentication token.' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized', message: 'User account not found.' });
    }
    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Invalid or expired token.' });
  }
}

// Alias for authenticate
export const authenticate = requireAuth;

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ 
        error: 'Forbidden', 
        message: `${role.charAt(0).toUpperCase() + role.slice(1)} access required.` 
      });
    }
    next();
  };
}

export const requireAdmin = requireRole('admin');

