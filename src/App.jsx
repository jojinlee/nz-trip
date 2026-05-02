import { useState } from "react";
import HomePage from "./HomePage";
import NZTrip from "./NZTrip";

const TABS = [
  { id: "home",      emoji: "🏠", label: "Home" },
  { id: "itinerary", emoji: "📅", label: "Itinerary" },
];

export default function App() {
  const [tab, setTab] = useState("home");

  return (
    <div style={{ position: "relative" }}>
      {tab === "home" ? <HomePage /> : <NZTrip />}

      {/* ── Bottom navigation ── */}
      <nav style={{
        position: "fixed", bottom: 0,
        left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 480,
        background: "#fff",
        borderTop: "1px solid #f0f0f0",
        display: "flex",
        boxShadow: "0 -4px 20px rgba(0,0,0,0.06)",
        zIndex: 150,
      }}>
        {TABS.map(item => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            style={{
              flex: 1, border: "none", background: "none",
              padding: "10px 8px 12px",
              display: "flex", flexDirection: "column",
              alignItems: "center", gap: 3,
              cursor: "pointer", fontFamily: "'Nunito', sans-serif",
              position: "relative",
            }}
          >
            {tab === item.id && (
              <div style={{
                position: "absolute", top: 0, left: "50%",
                transform: "translateX(-50%)",
                width: 40, height: 3,
                background: "linear-gradient(135deg, #667eea, #764ba2)",
                borderRadius: "0 0 3px 3px",
              }} />
            )}
            <span style={{ fontSize: 22 }}>{item.emoji}</span>
            <span style={{
              fontSize: 11, fontWeight: tab === item.id ? 800 : 600,
              color: tab === item.id ? "#667eea" : "#aaa",
              transition: "color 0.15s",
            }}>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
