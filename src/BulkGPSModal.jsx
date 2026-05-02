import { useState, useEffect } from "react";

async function geocode(address) {
  const r = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`,
    { headers: { Accept: "application/json" } }
  );
  const d = await r.json();
  if (d[0]) return { lat: parseFloat(d[0].lat), lng: parseFloat(d[0].lon) };
  return null;
}

function flattenActivities(data) {
  return data.days.flatMap((day, dayIdx) =>
    day.activities.map(act => ({
      id: act.id, dayIdx, dayLabel: day.label,
      name: act.name,
      address: act.address || "",
      lat: act.lat || 0,
      lng: act.lng || 0,
    }))
  );
}

const S = {
  th: { padding: "8px 12px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: 0.5, whiteSpace: "nowrap" },
  td: { padding: "6px 10px", verticalAlign: "middle" },
  input: { padding: "4px 8px", border: "1px solid #e0e0e0", borderRadius: 6, fontSize: 12, fontFamily: "'Nunito', sans-serif", width: "100%", outline: "none" },
};

export function BulkGPSModal({ open, onClose, data, onSave }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState({});
  const [status, setStatus] = useState({});

  useEffect(() => {
    if (open) { setRows(flattenActivities(data)); setStatus({}); }
  }, [open, data]);

  const update = (id, field, value) =>
    setRows(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));

  const lookupOne = async (row) => {
    if (!row.address) return;
    setLoading(p => ({ ...p, [row.id]: true }));
    setStatus(p => ({ ...p, [row.id]: "" }));
    try {
      const res = await geocode(row.address);
      if (res) {
        setRows(prev => prev.map(r => r.id === row.id ? { ...r, lat: res.lat, lng: res.lng } : r));
        setStatus(p => ({ ...p, [row.id]: "✓" }));
      } else {
        setStatus(p => ({ ...p, [row.id]: "?" }));
      }
    } catch {
      setStatus(p => ({ ...p, [row.id]: "!" }));
    }
    setLoading(p => ({ ...p, [row.id]: false }));
  };

  const lookupMissing = async () => {
    const missing = rows.filter(r => r.address && (!r.lat || !r.lng));
    for (const row of missing) {
      await lookupOne(row);
      await new Promise(r => setTimeout(r, 1100)); // Nominatim rate limit: 1 req/s
    }
  };

  if (!open) return null;

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 2000, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
      onClick={onClose}
    >
      <div
        style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 740, maxHeight: "90vh", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div>
            <h3 style={{ margin: 0, fontFamily: "'Nunito', sans-serif", fontWeight: 800, fontSize: 18, color: "#1a1a2e" }}>Bulk Edit GPS</h3>
            <p style={{ margin: "3px 0 0", fontSize: 12, color: "#999", fontFamily: "'Nunito', sans-serif" }}>
              Edit coordinates directly or geocode from address via OpenStreetMap
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
            <button onClick={lookupMissing} style={btn("#3498DB")}>🔍 Geocode Missing</button>
            <button onClick={() => { onSave(rows); onClose(); }} style={btn("linear-gradient(135deg,#667eea,#764ba2)")}>Save All</button>
            <button onClick={onClose} style={btn("#eee", "#555")}>✕</button>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowY: "auto", flex: 1 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'Nunito', sans-serif", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#f8f8f8", position: "sticky", top: 0, zIndex: 1 }}>
                <th style={S.th}>Day</th>
                <th style={S.th}>Activity</th>
                <th style={S.th}>Address</th>
                <th style={{ ...S.th, width: 100 }}>Lat</th>
                <th style={{ ...S.th, width: 100 }}>Lng</th>
                <th style={{ ...S.th, width: 80 }}>Look up</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.id} style={{ borderBottom: "1px solid #f5f5f5", background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                  <td style={S.td}><span style={{ fontSize: 11, color: "#aaa", fontWeight: 700 }}>{row.dayLabel}</span></td>
                  <td style={S.td}><span style={{ fontWeight: 800, color: "#1a1a2e" }}>{row.name}</span></td>
                  <td style={S.td}>
                    <input value={row.address} onChange={e => update(row.id, "address", e.target.value)} style={S.input} />
                  </td>
                  <td style={S.td}>
                    <input value={row.lat} onChange={e => update(row.id, "lat", parseFloat(e.target.value) || 0)} style={S.input} type="number" step="0.0001" />
                  </td>
                  <td style={S.td}>
                    <input value={row.lng} onChange={e => update(row.id, "lng", parseFloat(e.target.value) || 0)} style={S.input} type="number" step="0.0001" />
                  </td>
                  <td style={{ ...S.td, textAlign: "center" }}>
                    <button
                      onClick={() => lookupOne(row)}
                      disabled={!row.address || loading[row.id]}
                      style={{
                        padding: "4px 10px", border: "none", borderRadius: 6,
                        background: loading[row.id] ? "#ddd" : status[row.id] === "✓" ? "#d4f5e2" : "#e8f4ff",
                        color: status[row.id] === "✓" ? "#27ae60" : status[row.id] === "?" ? "#e74c3c" : "#3498DB",
                        fontSize: 13, fontWeight: 700, cursor: loading[row.id] ? "default" : "pointer",
                        fontFamily: "'Nunito', sans-serif", minWidth: 36,
                      }}
                    >
                      {loading[row.id] ? "…" : status[row.id] || "📍"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const btn = (bg, color = "#fff") => ({
  background: bg, color, border: "none", borderRadius: 8,
  padding: "8px 14px", fontSize: 13, fontWeight: 700,
  cursor: "pointer", fontFamily: "'Nunito', sans-serif",
});
