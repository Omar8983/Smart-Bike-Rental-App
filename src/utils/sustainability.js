const EARTH_RADIUS_KM = 6371;

function distanceKm(a, b) {
  if (a.lat == null || a.lng == null || b.lat == null || b.lng == null) return 0;
  const rad = (value) => (Number(value) * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

function rideImpact(km) {
  return { distance_km: Number(km.toFixed(2)), co2_saved_g: Math.round(km * 150), calories_burned: Math.round(km * 30) };
}

module.exports = { distanceKm, rideImpact };
