const pool = require('../config/db');
const HttpError = require('../utils/httpError');

async function list() {
  const { rows } = await pool.query(
    `SELECT s.station_id, s.name, s.location, s.lat::float, s.lng::float, s.capacity, s.operating_info, s.is_active,
       COUNT(b.bike_id) FILTER (WHERE b.status = 'available')::int AS available_bikes,
       GREATEST(s.capacity - COUNT(b.bike_id), 0)::int AS free_docks
     FROM stations s LEFT JOIN bikes b ON b.station_id = s.station_id
     WHERE s.is_active = TRUE GROUP BY s.station_id ORDER BY s.station_id`,
  );
  return rows;
}

async function create({ name, location, capacity, operating_info, lat, lng }) {
  const parsedCapacity = Number(capacity);
  if (!name || !location || !Number.isInteger(parsedCapacity) || parsedCapacity < 1) throw new HttpError(400, 'name, location, and a positive integer capacity are required');
  if ((lat !== undefined && (!Number.isFinite(Number(lat)) || Number(lat) < -90 || Number(lat) > 90))
    || (lng !== undefined && (!Number.isFinite(Number(lng)) || Number(lng) < -180 || Number(lng) > 180))) {
    throw new HttpError(400, 'Station coordinates are out of range');
  }
  const { rows } = await pool.query(
    'INSERT INTO stations (name, location, capacity, operating_info, lat, lng) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
    [name.trim(), location.trim(), parsedCapacity, operating_info || null, lat ?? null, lng ?? null],
  );
  return rows[0];
}

module.exports = { list, create };
