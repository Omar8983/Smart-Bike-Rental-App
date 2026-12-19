const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

async function register({ full_name, email, password }) {
  if (!full_name || !email || typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'full_name, email, and a password of at least 8 characters are required');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    'INSERT INTO users (full_name, email, password_hash) VALUES ($1, LOWER($2), $3) RETURNING user_id, full_name, email, role, created_at',
    [full_name.trim(), email.trim(), passwordHash],
  );
  return rows[0];
}

async function login({ email, password }) {
  if (!email || !password) throw new HttpError(400, 'email and password are required');
  const { rows } = await pool.query('SELECT * FROM users WHERE email = LOWER($1)', [email.trim()]);
  if (!rows[0] || !(await bcrypt.compare(password, rows[0].password_hash))) throw new HttpError(401, 'Invalid email or password');
  const user = rows[0];
  const authenticatedToken = jwt.sign({ role: user.role }, process.env.JWT_SECRET, {
    subject: String(user.user_id), expiresIn: process.env.JWT_EXPIRES_IN || '2h',
  });
  return { token: authenticatedToken, user: { user_id: user.user_id, full_name: user.full_name, email: user.email, role: user.role } };
}

module.exports = { register, login };
