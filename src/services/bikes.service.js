const crypto = require('crypto');
const QRCode = require('qrcode');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

async function list({ station_id, status } = {}) {
  const { rows } = await pool.query(
    `SELECT bike_id, station_id, qr_code, status, lock_state, lat::float, lng::float, location_updated_at
     FROM bikes WHERE ($1::int IS NULL OR station_id = $1) AND ($2::text IS NULL OR status = $2) ORDER BY bike_id`,
    [station_id ? Number(station_id) : null, status || null],
  );
  return rows;
}

async function create({ station_id }) {
  if (!Number.isInteger(Number(station_id))) throw new HttpError(400, 'station_id is required');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (station_id !== undefined && station_id !== null) {
      const station = await client.query('SELECT station_id, capacity FROM stations WHERE station_id = $1 AND is_active FOR UPDATE', [station_id]);
      if (!station.rowCount) throw new HttpError(404, 'Active station not found');
      const occupied = await client.query('SELECT COUNT(*)::int AS count FROM bikes WHERE station_id = $1', [station_id]);
      if (occupied.rows[0].count >= station.rows[0].capacity) throw new HttpError(409, 'Station is full');
    }
    const payload = `SB-${crypto.randomUUID()}`;
    const qrDataUrl = await QRCode.toDataURL(payload);
    const bike = (await client.query(
      "INSERT INTO bikes (station_id, qr_code, status, lock_state) VALUES ($1,$2,'available','locked') RETURNING bike_id, station_id, qr_code, status, lock_state",
      [station_id ?? null, payload],
    )).rows[0];
    await client.query('INSERT INTO qr_codes (bike_id, payload, qr_data_url) VALUES ($1,$2,$3)', [bike.bike_id, payload, qrDataUrl]);
    await client.query('COMMIT');
    return { ...bike, qr_data_url: qrDataUrl };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

async function updateStatus(bikeId, status) {
  if (!['available', 'maintenance'].includes(status)) throw new HttpError(400, 'status must be available or maintenance');
  const { rows } = await pool.query(
    `UPDATE bikes SET status = $2, lock_state = 'locked' WHERE bike_id = $1 AND status <> 'rented'
     RETURNING bike_id, station_id, qr_code, status, lock_state`, [bikeId, status],
  );
  if (!rows[0]) throw new HttpError(409, 'Bike not found or currently rented');
  return rows[0];
}

async function lockStatus(bikeId) {
  const { rows } = await pool.query('SELECT bike_id, lock_state FROM bikes WHERE bike_id = $1', [bikeId]);
  if (!rows[0]) throw new HttpError(404, 'Bike not found');
  return { bike_id: rows[0].bike_id, command: rows[0].lock_state === 'unlocked' ? 'UNLOCK' : 'LOCK', lock_state: rows[0].lock_state };
}

async function updateLocation(bikeId, { lat, lng }) {
  const latitude = Number(lat); const longitude = Number(lng);
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) throw new HttpError(400, 'lat or lng is out of range');
  const { rows } = await pool.query(
    'UPDATE bikes SET lat=$2, lng=$3, location_updated_at=NOW() WHERE bike_id=$1 RETURNING bike_id, lat::float, lng::float, location_updated_at',
    [bikeId, latitude, longitude],
  );
  if (!rows[0]) throw new HttpError(404, 'Bike not found');
  return rows[0];
}

async function getLocation(bikeId) {
  const { rows } = await pool.query('SELECT bike_id, lat::float, lng::float, location_updated_at FROM bikes WHERE bike_id=$1', [bikeId]);
  if (!rows[0]) throw new HttpError(404, 'Bike not found');
  return rows[0];
}

async function unlockAndStartTrip(bikeId, userId, { qr_payload, pricing_plan_id }) {
  if (!qr_payload || !pricing_plan_id) throw new HttpError(400, 'qr_payload and pricing_plan_id are required');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const bike = (await client.query('SELECT * FROM bikes WHERE bike_id=$1 FOR UPDATE', [bikeId])).rows[0];
    if (!bike) throw new HttpError(404, 'Bike not found');
    const qr = await client.query('SELECT 1 FROM qr_codes WHERE bike_id=$1 AND payload=$2 AND is_active=TRUE', [bikeId, qr_payload]);
    if (!qr.rowCount || bike.qr_code !== qr_payload) throw new HttpError(400, 'Invalid or expired QR code');
    if (bike.status !== 'available' || !bike.station_id) throw new HttpError(409, `Bike is ${bike.status} or not docked`);
    const active = await client.query("SELECT 1 FROM rentals WHERE user_id=$1 AND status='active'", [userId]);
    if (active.rowCount) throw new HttpError(409, 'You already have an active rental');
    const plan = await client.query('SELECT pricing_plan_id FROM pricing_plans WHERE pricing_plan_id=$1 AND is_active=TRUE', [pricing_plan_id]);
    if (!plan.rowCount) throw new HttpError(400, 'Active pricing plan not found');
    const rental = (await client.query(
      "INSERT INTO rentals (user_id,bike_id,start_station_id,pricing_plan_id) VALUES ($1,$2,$3,$4) RETURNING *",
      [userId, bikeId, bike.station_id, pricing_plan_id],
    )).rows[0];
    await client.query("UPDATE bikes SET status='rented', lock_state='unlocked', station_id=NULL WHERE bike_id=$1", [bikeId]);
    await client.query('COMMIT');
    return { rental, lock: { command: 'UNLOCK' } };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

module.exports = { list, create, updateStatus, lockStatus, updateLocation, getLocation, unlockAndStartTrip };
