const pool = require('../config/db');
const HttpError = require('../utils/httpError');

async function getMe(userId) {
  const { rows } = await pool.query('SELECT user_id, full_name, email, phone, role, created_at FROM users WHERE user_id = $1', [userId]);
  if (!rows[0]) throw new HttpError(404, 'User not found');
  return rows[0];
}

async function updateMe(userId, { full_name, phone }) {
  if (full_name !== undefined && (typeof full_name !== 'string' || !full_name.trim())) throw new HttpError(400, 'full_name must not be empty');
  const { rows } = await pool.query(
    'UPDATE users SET full_name = COALESCE($2, full_name), phone = COALESCE($3, phone) WHERE user_id = $1 RETURNING user_id, full_name, email, phone, role, created_at',
    [userId, full_name === undefined ? null : full_name.trim(), phone === undefined ? null : String(phone).trim()],
  );
  if (!rows[0]) throw new HttpError(404, 'User not found');
  return rows[0];
}

async function getStats(userId) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS completed_rides,
            COALESCE(SUM(distance_km), 0)::float AS km,
            COALESCE(SUM(co2_saved_g), 0)::float AS co2_saved_g,
            COALESCE(SUM(calories_burned), 0)::float AS calories_burned
     FROM rentals WHERE user_id = $1 AND status = 'completed'`, [userId],
  );
  return rows[0];
}

module.exports = { getMe, updateMe, getStats };
