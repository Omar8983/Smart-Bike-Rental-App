const pool = require('../config/db');
const HttpError = require('../utils/httpError');
const { distanceKm, rideImpact } = require('../utils/sustainability');

async function history(userId) {
  const { rows } = await pool.query(
    `SELECT r.*, b.qr_code, s1.name AS start_station, s2.name AS end_station, p.name AS pricing_plan
     FROM rentals r JOIN bikes b USING (bike_id)
     JOIN stations s1 ON s1.station_id=r.start_station_id
     LEFT JOIN stations s2 ON s2.station_id=r.end_station_id
     JOIN pricing_plans p USING (pricing_plan_id)
     WHERE r.user_id=$1 ORDER BY r.start_time DESC`, [userId],
  );
  return rows;
}

async function endRental(rentalId, userId, { station_id }) {
  if (!station_id || !Number.isInteger(Number(station_id))) throw new HttpError(400, 'station_id is required');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const rental = (await client.query(
      `SELECT r.*, b.lat AS bike_lat, b.lng AS bike_lng, p.price, EXTRACT(EPOCH FROM p.duration) AS plan_seconds
       FROM rentals r JOIN bikes b USING (bike_id) JOIN pricing_plans p USING (pricing_plan_id)
       WHERE r.rental_id=$1 AND r.user_id=$2 FOR UPDATE OF r,b`, [rentalId, userId],
    )).rows[0];
    if (!rental) throw new HttpError(404, 'Rental not found');
    if (rental.status !== 'active') throw new HttpError(409, 'Rental is already ended');
    const station = (await client.query('SELECT * FROM stations WHERE station_id=$1 AND is_active=TRUE FOR UPDATE', [station_id])).rows[0];
    if (!station) throw new HttpError(404, 'Active return station not found');
    const occupancy = await client.query('SELECT COUNT(*)::int AS count FROM bikes WHERE station_id=$1', [station_id]);
    if (occupancy.rows[0].count >= station.capacity) throw new HttpError(409, 'Return station is full');
    const bikeAtEnd = { lat: rental.bike_lat, lng: rental.bike_lng };
    const stationAtEnd = { lat: station.lat, lng: station.lng };
    const impact = rideImpact(distanceKm(bikeAtEnd, stationAtEnd));
    const now = new Date();
    const elapsedSeconds = Math.max(1, (now.getTime() - new Date(rental.start_time).getTime()) / 1000);
    const billedUnits = Math.max(1, Math.ceil(elapsedSeconds / Number(rental.plan_seconds)));
    const totalCost = (Number(rental.price) * billedUnits).toFixed(2);
    const updated = (await client.query(
      `UPDATE rentals SET end_time=$2, end_station_id=$3, status='completed', total_cost=$4,
       distance_km=$5, co2_saved_g=$6, calories_burned=$7 WHERE rental_id=$1 RETURNING *`,
      [rentalId, now.toISOString(), station_id, totalCost, impact.distance_km, impact.co2_saved_g, impact.calories_burned],
    )).rows[0];
    const openReports = await client.query("SELECT 1 FROM damage_reports WHERE bike_id=$1 AND status <> 'resolved' LIMIT 1", [rental.bike_id]);
    const returnedStatus = openReports.rowCount ? 'maintenance' : 'available';
    await client.query('UPDATE bikes SET status=$3, lock_state=\'locked\', station_id=$2 WHERE bike_id=$1', [rental.bike_id, station_id, returnedStatus]);
    await client.query('COMMIT');
    return { rental: updated, lock: { command: 'LOCK' } };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

module.exports = { history, endRental };
