const pool = require('../config/db');
const HttpError = require('../utils/httpError');

async function create(userId, { bike_id, issue_type, description }) {
  if (!bike_id || !issue_type || !description || !String(description).trim()) throw new HttpError(400, 'bike_id, issue_type, and description are required');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const bike = await client.query('SELECT bike_id FROM bikes WHERE bike_id=$1 FOR UPDATE', [bike_id]);
    if (!bike.rowCount) throw new HttpError(404, 'Bike not found');
    const report = (await client.query(
      'INSERT INTO damage_reports (bike_id,user_id,issue_type,description) VALUES ($1,$2,$3,$4) RETURNING *',
      [bike_id, userId, issue_type, String(description).trim()],
    )).rows[0];
    await client.query("UPDATE bikes SET status='maintenance', lock_state='locked' WHERE bike_id=$1 AND status <> 'rented'", [bike_id]);
    await client.query('COMMIT');
    return report;
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

async function list() {
  const { rows } = await pool.query(
    `SELECT d.*, b.qr_code, u.full_name AS reported_by
     FROM damage_reports d JOIN bikes b USING (bike_id) JOIN users u USING (user_id)
     ORDER BY d.created_at DESC`,
  );
  return rows;
}

async function adminStats() {
  const { rows } = await pool.query(
    `SELECT (SELECT COUNT(*)::int FROM bikes) AS total_bikes,
      (SELECT COUNT(*)::int FROM bikes WHERE status='available') AS available_bikes,
      (SELECT COUNT(*)::int FROM bikes WHERE status='rented') AS rented_bikes,
      (SELECT COUNT(*)::int FROM bikes WHERE status='maintenance') AS maintenance_bikes,
      (SELECT COUNT(*)::int FROM stations WHERE is_active) AS active_stations,
      (SELECT COUNT(*)::int FROM rentals WHERE status='active') AS active_rentals,
      (SELECT COUNT(*)::int FROM damage_reports WHERE status <> 'resolved') AS open_reports,
      (SELECT COALESCE(SUM(total_cost),0)::float FROM rentals WHERE status='completed') AS revenue_egp`,
  );
  return rows[0];
}

module.exports = { create, list, adminStats };
