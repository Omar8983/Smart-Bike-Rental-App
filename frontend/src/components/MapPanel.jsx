import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export default function MapPanel({ points = [], center }) {
  const usable = points.filter(point => Number.isFinite(Number(point.lat)) && Number.isFinite(Number(point.lng)));
  if (!usable.length) return <div className="map-empty">Map coordinates are not available yet.</div>;
  const mapCenter = center || [Number(usable[0].lat), Number(usable[0].lng)];
  return <div className="map-frame"><MapContainer center={mapCenter} zoom={13} scrollWheelZoom={false}>
    <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {usable.map((point, i) => <CircleMarker key={`${point.station_id || point.bike_id || i}`} center={[Number(point.lat), Number(point.lng)]} radius={8} pathOptions={{ color: '#B8812A', fillColor: '#E6B755', fillOpacity: .85 }}><Popup>{point.name || `Bike ${point.bike_id || ''}`}</Popup></CircleMarker>)}
  </MapContainer></div>;
}
