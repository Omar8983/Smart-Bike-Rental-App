const pool = require('../config/db');

async function list() {
  const { rows } = await pool.query(
    `SELECT pricing_plan_id, name, EXTRACT(EPOCH FROM duration)::int AS duration_seconds, price::float AS price_egp
     FROM pricing_plans WHERE is_active=TRUE ORDER BY price`,
  );
  return rows;
}

module.exports = { list };
