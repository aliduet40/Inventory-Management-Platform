import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import pool from '../db/pool.js';

export const authMiddleware = async (req, res, next) => {
  const Auth = req.headers.authorization;
  if (!Auth || !Auth.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });
  const token = Auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    // display basic user info
    req.user = { id: payload.id, email: payload.email, role: payload.role };
    next();
  }
   catch (err) {
    return res.status(401).json({ message: 'Invalid token try again.' });
  }
};

export const require_role = (role) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  if (req.user.role !== role) return res.status(403)
    .json({ message: 'Your role is invalid' });
    next();
};
