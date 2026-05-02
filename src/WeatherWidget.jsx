import { useState, useEffect } from "react";

// WMO weather code → emoji
const WMO = {
  0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️",
  45: "🌫️", 48: "🌫️",
  51: "🌦️", 53: "🌦️", 55: "🌧️",
  61: "🌧️", 63: "🌧️", 65: "🌧️",
  71: "❄️", 73: "❄️", 75: "❄️",
  80: "🌦️", 81: "🌧️", 82: "⛈️",
  95: "⛈️", 96: "⛈️", 99: "⛈️",
};

const cache = {};

export function WeatherWidget({ lat, lng, date }) {
  const [w, setW] = useState(null);

  useEffect(() => {
    if (!lat || !lng || !date) return;
    // Use same calendar day from 2024 as a historical proxy
    const histDate = date.replace("2026", "2024");
    const key = `${lat}|${lng}|${histDate}`;
    if (cache[key]) { setW(cache[key]); return; }

    fetch(
      `https://archive-api.open-meteo.com/v1/archive` +
      `?latitude=${lat}&longitude=${lng}` +
      `&start_date=${histDate}&end_date=${histDate}` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode` +
      `&timezone=Pacific%2FAuckland`
    )
      .then(r => r.json())
      .then(data => {
        const d = data.daily;
        if (d?.temperature_2m_max?.[0] != null) {
          const result = {
            max: Math.round(d.temperature_2m_max[0]),
            min: Math.round(d.temperature_2m_min[0]),
            precip: d.precipitation_sum[0] ?? 0,
            code: d.weathercode[0] ?? 0,
          };
          cache[key] = result;
          setW(result);
        }
      })
      .catch(() => {});
  }, [lat, lng, date]);

  if (!w) return null;
  const icon = WMO[w.code] ?? "🌡️";

  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 8,
      background: "linear-gradient(135deg, #e8f4ff, #f0e8ff)",
      borderRadius: 10, padding: "5px 12px",
      border: "1.5px solid #d0e8ff",
      fontFamily: "'Nunito', sans-serif", fontSize: 13, fontWeight: 600,
      marginTop: 6,
    }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      <span style={{ color: "#e74c3c" }}>{w.max}°</span>
      <span style={{ color: "#aaa" }}>/</span>
      <span style={{ color: "#3498db" }}>{w.min}°C</span>
      {w.precip > 1 && (
        <span style={{ color: "#4a9edd", fontSize: 12 }}>💧{Math.round(w.precip)}mm</span>
      )}
      <span style={{ fontSize: 10, color: "#bbb", fontWeight: 500 }}>2024 avg</span>
    </div>
  );
}
