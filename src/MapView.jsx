import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Polyline, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const CAT_COLORS = {
  transport: "#FF6B6B", nature: "#2ECC71", food: "#F39C12",
  activity: "#3498DB", accommodation: "#9B59B6",
  sightseeing: "#E91E63", drive: "#00BCD4",
};

function AutoBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (!positions.length) return;
    if (positions.length === 1) {
      map.setView(positions[0], 13);
    } else {
      map.fitBounds(positions, { padding: [40, 40] });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(positions)]);
  return null;
}

export function MapView({ activities }) {
  const valid = activities.filter(a => a.lat && a.lng);

  if (!valid.length) {
    return (
      <div style={{
        height: 200, display: "flex", alignItems: "center", justifyContent: "center",
        color: "#aaa", fontSize: 14, fontFamily: "'Nunito', sans-serif",
        border: "2px dashed #eee", borderRadius: 14, margin: "12px 0",
      }}>
        No location data for this day
      </div>
    );
  }

  const positions = valid.map(a => [a.lat, a.lng]);

  return (
    <div style={{ borderRadius: 14, overflow: "hidden", margin: "12px 0", boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }}>
      <MapContainer
        center={positions[0]}
        zoom={10}
        style={{ height: 400 }}
        scrollWheelZoom={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
        />
        <AutoBounds positions={positions} />
        {positions.length > 1 && (
          <Polyline positions={positions} color="#667eea" weight={2} opacity={0.4} dashArray="6" />
        )}
        {valid.map(act => (
          <CircleMarker
            key={act.id}
            center={[act.lat, act.lng]}
            radius={11}
            fillColor={CAT_COLORS[act.category] || "#667eea"}
            color="white"
            weight={2.5}
            fillOpacity={0.88}
          >
            <Popup>
              <div style={{ fontFamily: "'Nunito', sans-serif", minWidth: 150 }}>
                <strong style={{ fontSize: 14, color: "#1a1a2e" }}>{act.name}</strong>
                {act.time && (
                  <div style={{ color: "#888", fontSize: 12, marginTop: 2 }}>{act.time}</div>
                )}
                {act.address && (
                  <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>📍 {act.address}</div>
                )}
                {act.notes && (
                  <div style={{ fontSize: 12, color: "#999", fontStyle: "italic", marginTop: 4 }}>💡 {act.notes}</div>
                )}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
