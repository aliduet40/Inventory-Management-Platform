import pool from '../db/pool.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config/index.js'; // all of these dependencies

export const register = async (req, res, next) => {
  const { name, email, password, role } = req.body;
  try {
    const { rows } = await pool.query('SELECT id FROM users WHERE email=$1', [email]);

    if (rows.length) {
      return res.status(400).json({ message: 'Email exists' });
    }

    const hash = await bcrypt.hash(password, 10);
    const insert = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id, name, email, role, created_at',
      [name, email, hash, role || 'user']
    );
    const user = insert.rows[0];
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const { rows } = await pool.query('SELECT id, password, name, role FROM users WHERE email=$1', [email]);
    if (!rows.length) {
      return res.status(400).json({ message: 'WRONG CREDENTIALS' });

    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
    res.json({ token });
  } catch (err) {
    next(err);
  }
};

export const me = async (req, res, next) => {
  try {
    // minimal: return data in token; optionally fetch DB if needed
    const { id } = req.user;
    const { rows } = await pool.query('SELECT id, name, email, role, created_at FROM users WHERE id=$1', [id]);
    if (!rows.length) return res.status(404).json({ message: 'User not found' });
    res.json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
};

export default { register, login, me };
