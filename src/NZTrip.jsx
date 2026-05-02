import { useState, useEffect, useRef, useCallback } from "react";
import { WeatherWidget } from "./WeatherWidget";
import { MapView } from "./MapView";
import { BulkGPSModal } from "./BulkGPSModal";

const STORAGE_KEY = "nz-trip-2026";

const CATEGORIES = {
  transport: { emoji: "✈️", color: "#FF6B6B", bg: "#FFF0F0" },
  nature: { emoji: "🏔️", color: "#2ECC71", bg: "#F0FFF4" },
  food: { emoji: "🍽️", color: "#F39C12", bg: "#FFFBF0" },
  activity: { emoji: "🎯", color: "#3498DB", bg: "#F0F7FF" },
  accommodation: { emoji: "🏕️", color: "#9B59B6", bg: "#F8F0FF" },
  sightseeing: { emoji: "📸", color: "#E91E63", bg: "#FFF0F5" },
  drive: { emoji: "🚐", color: "#00BCD4", bg: "#F0FDFF" },
};

const DEFAULT_DATA = {
  trip: "NZ South Island Adventure 🇳🇿",
  days: [
    {
      date: "2026-08-17", label: "Mon 17/8", title: "Auckland → Christchurch",
      accommodation: "",
      activities: [
        { id: "d1-1", time: "14:25", name: "Flight to Christchurch", duration: 90, category: "transport", lat: -43.4894, lng: 172.5322, address: "Christchurch Airport", openingHours: "", notes: "" },
      ]
    },
    {
      date: "2026-08-18", label: "Tue 18/8", title: "Christchurch → Lake Tekapo",
      accommodation: "Lakes Edge Holiday Park",
      activities: [
        { id: "d2-1", time: "09:00", name: "Collect Campervan", duration: 60, category: "transport", lat: -43.489, lng: 172.532, address: "Christchurch", openingHours: "", notes: "Pick up from depot" },
        { id: "d2-2", time: "10:30", name: "Drive to Lake Tekapo", duration: 180, category: "drive", lat: -44.0047, lng: 170.4773, address: "Lake Tekapo", openingHours: "", notes: "~3hr drive via SH1 & SH8" },
        { id: "d2-3", time: "14:00", name: "Fairlie Bakehouse", duration: 30, category: "food", lat: -44.0987, lng: 170.8274, address: "68 Main St, Fairlie", openingHours: "7am–4pm daily", notes: "Famous pies! 30 min detour" },
        { id: "d2-4", time: "15:30", name: "Church of the Good Shepherd", duration: 30, category: "sightseeing", lat: -44.0038, lng: 170.4816, address: "Pioneer Dr, Lake Tekapo", openingHours: "9am–5pm (free)", notes: "Iconic lakeside chapel" },
        { id: "d2-5", time: "16:30", name: "Tekapo Springs (Hot Pools)", duration: 90, category: "activity", lat: -44.0063, lng: 170.4715, address: "6 Lakeside Dr, Lake Tekapo", openingHours: "10am–9pm", notes: "Hot pools with mountain views" },
        { id: "d2-6", time: "18:30", name: "Astro Cafe", duration: 60, category: "food", lat: -44.0041, lng: 170.4651, address: "Mt John Summit, Lake Tekapo", openingHours: "10am–5pm", notes: "Coffee with incredible views" },
        { id: "d2-7", time: "20:00", name: "Stargazing (Dark Sky Reserve)", duration: 90, category: "activity", lat: -44.004, lng: 170.465, address: "Dark Sky Project, Lake Tekapo", openingHours: "Check schedule", notes: "Book in advance!" },
        { id: "d2-8", time: "19:00", name: "Better Batter NZ", duration: 45, category: "food", lat: -44.004, lng: 170.479, address: "Lake Tekapo", openingHours: "", notes: "Fish & chips" },
      ]
    },
    {
      date: "2026-08-19", label: "Wed 19/8", title: "Mt Cook & Tasman Glacier",
      accommodation: "Glentanner Holiday Park / White Horse Hill DOC",
      activities: [
        { id: "d3-1", time: "08:00", name: "Drive to Mt Cook", duration: 60, category: "drive", lat: -43.7340, lng: 170.0960, address: "Aoraki/Mt Cook Village", openingHours: "", notes: "" },
        { id: "d3-2", time: "09:30", name: "Hooker Valley Track", duration: 180, category: "nature", lat: -43.7167, lng: 170.0930, address: "Hooker Valley Track", openingHours: "Open 24hr", notes: "Easy, iconic. 10km return, ~3hr" },
        { id: "d3-3", time: "13:00", name: "Mt Cook Alpine Salmon", duration: 45, category: "food", lat: -43.905, lng: 170.132, address: "SH8, Mt Cook", openingHours: "9am–5pm", notes: "Fresh salmon!" },
        { id: "d3-4", time: "14:30", name: "Tasman Glacier Viewpoint", duration: 60, category: "nature", lat: -43.7260, lng: 170.1550, address: "Tasman Glacier Rd", openingHours: "Open 24hr", notes: "Short walk to viewpoint" },
        { id: "d3-5", time: "16:00", name: "Kea Point Track", duration: 60, category: "nature", lat: -43.7240, lng: 170.0920, address: "Kea Point, Mt Cook", openingHours: "Open 24hr", notes: "Short & scenic, Mueller Glacier views" },
      ]
    },
    {
      date: "2026-08-20", label: "Thu 20/8", title: "Mt Cook → Wanaka",
      accommodation: "Top 10 Wanaka",
      activities: [
        { id: "d4-1", time: "08:30", name: "Lake Pukaki Viewpoints", duration: 30, category: "sightseeing", lat: -44.085, lng: 170.175, address: "Lake Pukaki, SH8", openingHours: "", notes: "Turquoise glacial lake!" },
        { id: "d4-2", time: "10:00", name: "Lindis Pass", duration: 30, category: "sightseeing", lat: -44.578, lng: 169.818, address: "Lindis Pass", openingHours: "", notes: "Photo stop – golden tussock hills" },
        { id: "d4-3", time: "12:00", name: "Arrive Wanaka", duration: 30, category: "drive", lat: -44.696, lng: 169.132, address: "Wanaka", openingHours: "", notes: "" },
        { id: "d4-4", time: "13:00", name: "That Wanaka Tree", duration: 20, category: "sightseeing", lat: -44.6985, lng: 169.1244, address: "Wanaka Lakefront", openingHours: "", notes: "The famous lone willow in the lake" },
        { id: "d4-5", time: "14:00", name: "Blue Pools Walk", duration: 60, category: "nature", lat: -44.1617, lng: 169.2823, address: "Blue Pools Track, Haast Pass", openingHours: "Open 24hr", notes: "Short walk, crystal clear pools" },
      ]
    },
    {
      date: "2026-08-21", label: "Fri 21/8", title: "Queenstown / Glenorchy",
      accommodation: "Hampshire Holiday Park",
      activities: [
        { id: "d5-1", time: "08:30", name: "Drive to Queenstown", duration: 60, category: "drive", lat: -45.0312, lng: 168.6626, address: "Queenstown", openingHours: "", notes: "~1hr from Wanaka" },
        { id: "d5-2", time: "10:00", name: "Arrowtown", duration: 90, category: "sightseeing", lat: -44.9402, lng: 168.8316, address: "Arrowtown", openingHours: "", notes: "Historic gold mining village" },
        { id: "d5-3", time: "12:00", name: "Deer Park Heights", duration: 60, category: "sightseeing", lat: -45.0295, lng: 168.7124, address: "Deer Park Heights, Queenstown", openingHours: "9am–dusk", notes: "Panoramic views + animals" },
        { id: "d5-4", time: "14:00", name: "Drive to Glenorchy", duration: 45, category: "drive", lat: -44.8496, lng: 168.3820, address: "Glenorchy", openingHours: "", notes: "Stunning lakeside road" },
        { id: "d5-5", time: "15:00", name: "Glenorchy Lagoon Walk", duration: 60, category: "nature", lat: -44.848, lng: 168.382, address: "Glenorchy Lagoon", openingHours: "Open 24hr", notes: "Easy boardwalk, LOTR filming area" },
        { id: "d5-6", time: "16:30", name: "Paradise (LOTR Filming)", duration: 60, category: "sightseeing", lat: -44.765, lng: 168.336, address: "Paradise, Glenorchy", openingHours: "", notes: "Lord of the Rings locations" },
        { id: "d5-7", time: "18:00", name: "Rees Valley Track (short section)", duration: 60, category: "nature", lat: -44.838, lng: 168.392, address: "Rees Valley", openingHours: "Open 24hr", notes: "Even the short section is nice" },
      ]
    },
    {
      date: "2026-08-22", label: "Sat 22/8", title: "Queenstown",
      accommodation: "Queenstown Lakeview Holiday Park / Arthurs Point DOC",
      activities: [
        { id: "d6-1", time: "10:00", name: "Skyline Luge", duration: 120, category: "activity", lat: -45.0286, lng: 168.6564, address: "Brecon St, Queenstown", openingHours: "10am–7pm", notes: "Gondola + Luge rides" },
        { id: "d6-2", time: "13:00", name: "Wine Tasting – Gibbston Valley", duration: 120, category: "food", lat: -45.0153, lng: 168.9271, address: "1820 SH6, Gibbston", openingHours: "10am–5pm", notes: "Famous Pinot Noir region" },
      ]
    },
    {
      date: "2026-08-23", label: "Sun 23/8", title: "Te Anau",
      accommodation: "Te Anau TOP 10",
      activities: [
        { id: "d7-1", time: "08:30", name: "Drive to Te Anau", duration: 120, category: "drive", lat: -45.4146, lng: 167.7180, address: "Te Anau", openingHours: "", notes: "~2hr from Queenstown" },
        { id: "d7-2", time: "11:00", name: "Te Anau Glowworm Caves", duration: 150, category: "activity", lat: -45.4564, lng: 167.6476, address: "Glowworm Caves, Te Anau", openingHours: "Check schedule", notes: "Book in advance!" },
        { id: "d7-3", time: "14:00", name: "Te Anau Lakeside Walk", duration: 60, category: "nature", lat: -45.414, lng: 167.718, address: "Te Anau Lakefront", openingHours: "", notes: "Pleasant lakeside stroll" },
        { id: "d7-4", time: "15:30", name: "Te Anau Bird Sanctuary", duration: 60, category: "nature", lat: -45.423, lng: 167.721, address: "Te Anau Bird Sanctuary", openingHours: "Check hours", notes: "See takahē + native birds" },
      ]
    },
    {
      date: "2026-08-24", label: "Mon 24/8", title: "Milford Sound / Te Anau",
      accommodation: "Te Anau Lakeview Holiday Park",
      activities: [
        { id: "d8-1", time: "07:00", name: "Drive to Milford Sound", duration: 120, category: "drive", lat: -44.6716, lng: 167.9269, address: "Milford Sound", openingHours: "", notes: "Epic 2hr drive, many stops" },
        { id: "d8-2", time: "08:00", name: "Kingston (Lake Wakatipu)", duration: 20, category: "sightseeing", lat: -45.329, lng: 168.711, address: "Kingston, Queenstown-Lakes", openingHours: "", notes: "Quick photo stop" },
        { id: "d8-3", time: "08:30", name: "Devil's Staircase Viewpoints", duration: 20, category: "sightseeing", lat: -45.39, lng: 168.43, address: "Devil's Staircase Lookout", openingHours: "", notes: "Dramatic mountain pass views" },
        { id: "d8-4", time: "09:15", name: "Mirror Lakes", duration: 20, category: "sightseeing", lat: -44.997, lng: 168.059, address: "Mirror Lakes, Milford Rd", openingHours: "", notes: "Perfect reflections on calm days" },
        { id: "d8-5", time: "09:45", name: "The Chasm", duration: 30, category: "nature", lat: -44.755, lng: 167.966, address: "The Chasm Walk, Milford Rd", openingHours: "", notes: "Short walk to carved rock formations" },
        { id: "d8-6", time: "10:15", name: "Homer Tunnel", duration: 15, category: "sightseeing", lat: -44.765, lng: 168.024, address: "Homer Tunnel, Milford Rd", openingHours: "", notes: "One-way tunnel through mountain" },
        { id: "d8-7", time: "11:00", name: "Key Summit Track (weather permitting)", duration: 120, category: "nature", lat: -44.940, lng: 168.092, address: "Key Summit Track, The Divide", openingHours: "Open 24hr", notes: "Short alpine walk if weather allows" },
        { id: "d8-8", time: "13:30", name: "Milford Sound Cruise", duration: 120, category: "activity", lat: -44.6716, lng: 167.9269, address: "Milford Sound Terminal", openingHours: "Various departures", notes: "Book in advance! ~2hr cruise" },
      ]
    },
    {
      date: "2026-08-25", label: "Tue 25/8", title: "Te Anau → Dunedin → Oamaru",
      accommodation: "",
      activities: [
        { id: "d9-1", time: "07:30", name: "Drive to Dunedin", duration: 240, category: "drive", lat: -45.8788, lng: 170.5028, address: "Dunedin", openingHours: "", notes: "~4hr drive" },
        { id: "d9-2", time: "12:00", name: "Baldwin Street", duration: 30, category: "sightseeing", lat: -45.8494, lng: 170.5343, address: "Baldwin St, Dunedin", openingHours: "", notes: "World's steepest residential street" },
        { id: "d9-3", time: "13:00", name: "Otago Peninsula", duration: 120, category: "nature", lat: -45.8621, lng: 170.6918, address: "Otago Peninsula", openingHours: "Check tours", notes: "Albatross + seals + penguins" },
        { id: "d9-4", time: "15:30", name: "Victorian Precinct, Oamaru", duration: 60, category: "sightseeing", lat: -45.0993, lng: 170.9721, address: "Harbour St, Oamaru", openingHours: "Shops 10am–5pm", notes: "Historic Victorian architecture" },
        { id: "d9-5", time: "17:30", name: "Blue Penguin Colony", duration: 90, category: "nature", lat: -45.1036, lng: 170.9754, address: "Oamaru Blue Penguin Colony", openingHours: "Evening viewings ~5:30pm", notes: "Evening viewing – book ahead!" },
      ]
    },
    {
      date: "2026-08-26", label: "Wed 26/8", title: "Oamaru → Christchurch",
      accommodation: "Oamaru Harbour Top 10(?)",
      activities: [
        { id: "d10-1", time: "09:00", name: "Shamarra Alpacas", duration: 60, category: "activity", lat: -45.065, lng: 170.913, address: "Shamarra Alpacas, Oamaru", openingHours: "11am, 1pm, 4pm slots", notes: "Got time slot – check which!" },
        { id: "d10-2", time: "11:00", name: "Drive to Christchurch", duration: 225, category: "drive", lat: -43.532, lng: 172.636, address: "Christchurch", openingHours: "", notes: "~3hr 46min drive" },
      ]
    },
    {
      date: "2026-08-27", label: "Thu 27/8", title: "Christchurch → Auckland",
      accommodation: "",
      activities: [
        { id: "d11-1", time: "10:00", name: "Return Campervan", duration: 60, category: "transport", lat: -43.489, lng: 172.532, address: "Christchurch", openingHours: "", notes: "Return to depot" },
        { id: "d11-2", time: "13:50", name: "Flight to Auckland", duration: 75, category: "transport", lat: -43.489, lng: 172.532, address: "Christchurch Airport", openingHours: "", notes: "1:50pm flight" },
      ]
    },
    {
      date: "2026-08-28", label: "Fri 28/8", title: "Auckland",
      accommodation: "",
      activities: [
        { id: "d12-1", time: "10:00", name: "Free day in Auckland", duration: 480, category: "sightseeing", lat: -36.848, lng: 174.763, address: "Auckland", openingHours: "", notes: "Explore the city!" },
      ]
    },
    {
      date: "2026-08-29", label: "Sat 29/8", title: "Flight Home (AKL → KUL)",
      accommodation: "",
      activities: [
        { id: "d13-1", time: "TBD", name: "Flight Auckland → KL", duration: 660, category: "transport", lat: -36.848, lng: 174.763, address: "Auckland Airport", openingHours: "", notes: "Check flight time" },
      ]
    },
  ]
};

const mapsUrl = (name, lat, lng) =>
  `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=&query=${encodeURIComponent(name)}`;

const formatTime = (t) => {
  if (!t || t === "TBD") return t || "";
  const [h, m] = t.split(":");
  const hr = parseInt(h);
  const ampm = hr >= 12 ? "PM" : "AM";
  const h12 = hr % 12 || 12;
  return `${h12}:${m} ${ampm}`;
};

// ── Modal ──
function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(0,0,0,0.35)", display: "flex",
      alignItems: "flex-end", justifyContent: "center",
      animation: "fadeIn 0.2s ease"
    }} onClick={onClose}>
      <div style={{
        background: "#fff", borderRadius: "20px 20px 0 0",
        width: "100%", maxWidth: 480, maxHeight: "85vh",
        overflow: "auto", padding: "24px 20px 32px",
        boxShadow: "0 -8px 40px rgba(0,0,0,0.15)",
        animation: "slideUp 0.25s ease"
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontFamily: "'Nunito', sans-serif", fontWeight: 800, color: "#1a1a2e" }}>{title}</h3>
          <button onClick={onClose} style={{
            background: "#f0f0f0", border: "none", borderRadius: 20,
            width: 32, height: 32, fontSize: 18, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FieldInput({ label, value, onChange, type = "text", placeholder = "" }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ fontSize: 12, fontWeight: 700, color: "#666", textTransform: "uppercase", letterSpacing: 0.5, fontFamily: "'Nunito', sans-serif" }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{
          width: "100%", padding: "10px 12px", border: "2px solid #e8e8e8", borderRadius: 10,
          fontSize: 15, fontFamily: "'Nunito', sans-serif", marginTop: 4, boxSizing: "border-box",
          outline: "none", transition: "border 0.2s",
        }}
        onFocus={e => e.target.style.borderColor = "#667eea"}
        onBlur={e => e.target.style.borderColor = "#e8e8e8"}
      />
    </div>
  );
}

// ── Main component ──
export default function NZTrip() {
  const [data, setData] = useState(null);
  const [activeDay, setActiveDay] = useState(0);
  const [expandedId, setExpandedId] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [addModal, setAddModal] = useState(false);
  const [editAccom, setEditAccom] = useState(false);
  const [accomDraft, setAccomDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("timeline");
  const [bulkGPSOpen, setBulkGPSOpen] = useState(false);
  const [printMode, setPrintMode] = useState(false);
  const tabsRef = useRef(null);
  const accomRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get(STORAGE_KEY);
        if (result && result.value) {
          setData(JSON.parse(result.value));
        } else {
          setData(DEFAULT_DATA);
          await window.storage.set(STORAGE_KEY, JSON.stringify(DEFAULT_DATA));
        }
      } catch {
        setData(DEFAULT_DATA);
      }
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (data && !loading) {
      window.storage.set(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
    }
  }, [data, loading]);

  // Print: render all days, trigger window.print(), reset on afterprint
  const handlePrint = useCallback(() => setPrintMode(true), []);
  useEffect(() => {
    if (!printMode) return;
    const t = setTimeout(() => window.print(), 200);
    return () => clearTimeout(t);
  }, [printMode]);
  useEffect(() => {
    const off = () => setPrintMode(false);
    window.addEventListener("afterprint", off);
    return () => window.removeEventListener("afterprint", off);
  }, []);

  const updateActivity = (dayIdx, actId, updates) => {
    setData(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      const act = next.days[dayIdx].activities.find(a => a.id === actId);
      if (act) Object.assign(act, updates);
      return next;
    });
  };

  const addActivity = (dayIdx, newAct) => {
    setData(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      next.days[dayIdx].activities.push({ ...newAct, id: `d${dayIdx}-${Date.now()}` });
      next.days[dayIdx].activities.sort((a, b) => (a.time || "").localeCompare(b.time || ""));
      return next;
    });
  };

  const deleteActivity = (dayIdx, actId) => {
    setData(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      next.days[dayIdx].activities = next.days[dayIdx].activities.filter(a => a.id !== actId);
      return next;
    });
  };

  const updateAccommodation = (dayIdx, value) => {
    setData(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      next.days[dayIdx].accommodation = value;
      return next;
    });
  };

  const applyBulkGPS = (rows) => {
    setData(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      rows.forEach(row => {
        const act = next.days[row.dayIdx]?.activities.find(a => a.id === row.id);
        if (act) { act.lat = row.lat; act.lng = row.lng; act.address = row.address; }
      });
      return next;
    });
  };

  const resetData = async () => {
    setData(DEFAULT_DATA);
    try { await window.storage.set(STORAGE_KEY, JSON.stringify(DEFAULT_DATA)); } catch {}
  };

  if (loading || !data) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "#fff", fontFamily: "'Nunito', sans-serif", fontSize: 20 }}>
        Loading your adventure... 🗺️
      </div>
    );
  }

  // ── Print mode: clean multi-day document for PDF export ──
  if (printMode) {
    return (
      <>
        <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Fredoka+One&display=swap" rel="stylesheet" />
        <style>{`
          body { margin: 0; }
          @media print { @page { margin: 15mm 12mm; } .page-break { page-break-before: always; } }
        `}</style>
        <div style={{ fontFamily: "'Nunito', sans-serif", maxWidth: 700, margin: "0 auto", padding: "24px 24px 48px", color: "#1a1a2e" }}>
          <div style={{ marginBottom: 28, paddingBottom: 16, borderBottom: "3px solid #667eea" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#667eea", textTransform: "uppercase", letterSpacing: 1.5 }}>Aug 17–29, 2026 · NZ South Island</div>
            <h1 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 30, color: "#1a1a2e", margin: "6px 0 0", fontWeight: 400 }}>{data.trip}</h1>
          </div>
          {data.days.map((d, di) => {
            const acts = [...d.activities].sort((a, b) => (a.time || "").localeCompare(b.time || ""));
            return (
              <div key={di} className={di > 0 ? "page-break" : ""} style={{ marginBottom: 32 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
                  <span style={{ fontWeight: 900, fontSize: 13, color: "#667eea", background: "#f0f0ff", borderRadius: 6, padding: "2px 8px" }}>{d.label}</span>
                  <h2 style={{ fontSize: 18, fontWeight: 900, margin: 0 }}>{d.title}</h2>
                </div>
                {d.accommodation && (
                  <div style={{ fontSize: 13, color: "#764ba2", fontWeight: 700, marginBottom: 10 }}>🏕️ {d.accommodation}</div>
                )}
                <div style={{ borderLeft: "3px solid #667eea30", paddingLeft: 14 }}>
                  {acts.map(act => {
                    const cat = CATEGORIES[act.category] || CATEGORIES.activity;
                    return (
                      <div key={act.id} style={{ marginBottom: 9, display: "flex", gap: 12, alignItems: "flex-start" }}>
                        <span style={{ fontWeight: 800, fontSize: 12, color: "#888", minWidth: 58, flexShrink: 0, paddingTop: 2 }}>
                          {formatTime(act.time) || "TBD"}
                        </span>
                        <div style={{ flex: 1 }}>
                          <span>{cat.emoji}</span>
                          <span style={{ fontWeight: 800, fontSize: 14, marginLeft: 5 }}>{act.name}</span>
                          {act.duration > 0 && (
                            <span style={{ fontSize: 11, color: "#bbb", marginLeft: 6 }}>
                              {act.duration >= 60 ? `${Math.floor(act.duration / 60)}h${act.duration % 60 ? act.duration % 60 + "m" : ""}` : `${act.duration}m`}
                            </span>
                          )}
                          {act.address && <div style={{ fontSize: 12, color: "#888", marginTop: 1 }}>📍 {act.address}</div>}
                          {act.openingHours && <div style={{ fontSize: 12, color: "#888", marginTop: 1 }}>🕐 {act.openingHours}</div>}
                          {act.notes && <div style={{ fontSize: 12, color: "#999", fontStyle: "italic", marginTop: 1 }}>💡 {act.notes}</div>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  // ── Normal interactive view ──
  const day = data.days[activeDay];
  const sorted = [...day.activities].sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  const weatherAct =
    day.activities.find(a => a.lat && a.lng && !["transport", "drive"].includes(a.category)) ||
    day.activities.find(a => a.lat && a.lng);

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Fredoka+One&display=swap" rel="stylesheet" />
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { transform: translateY(100%) } to { transform: translateY(0) } }
        @keyframes pop { 0% { transform: scale(0.95); opacity: 0 } 100% { transform: scale(1); opacity: 1 } }
        .activity-card { animation: pop 0.3s ease forwards; opacity: 0; }
        .tab-btn { flex-shrink: 0; padding: 8px 14px; border: none; border-radius: 30px; font-family: 'Nunito', sans-serif; font-weight: 700; font-size: 13px; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .tab-btn.active { background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; box-shadow: 0 4px 14px rgba(102,126,234,0.4); transform: scale(1.05); }
        .tab-btn:not(.active) { background: #f0f0f5; color: #555; }
        .tab-btn:not(.active):hover { background: #e4e4ee; }
        .map-btn { display: inline-flex; align-items: center; gap: 4px; padding: 6px 12px; border: none; border-radius: 8px; background: #4285F4; color: #fff; font-size: 12px; font-weight: 700; font-family: 'Nunito', sans-serif; cursor: pointer; text-decoration: none; transition: transform 0.15s; }
        .map-btn:active { transform: scale(0.95); }
        .cat-select { padding: 8px 12px; border: 2px solid #e8e8e8; border-radius: 10px; font-size: 14px; font-family: 'Nunito', sans-serif; width: 100%; background: #fff; }
        .view-toggle { flex-shrink: 0; padding: 7px 16px; border: none; border-radius: 20px; font-family: 'Nunito', sans-serif; font-weight: 700; font-size: 13px; cursor: pointer; transition: all 0.2s; }
        .view-toggle.active { background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; box-shadow: 0 3px 10px rgba(102,126,234,0.35); }
        .view-toggle:not(.active) { background: #f0f0f5; color: #666; }
        .hdr-icon-btn { background: rgba(255,255,255,0.18); border: none; border-radius: 10px; color: #fff; width: 36px; height: 36px; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.15s; }
        .hdr-icon-btn:hover { background: rgba(255,255,255,0.28); }
        @media print { .no-print { display: none !important; } }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #f8faff 0%, #fff5f5 30%, #f0fffe 60%, #fef9ff 100%)",
        fontFamily: "'Nunito', sans-serif",
        maxWidth: 480, margin: "0 auto",
        paddingBottom: 100,
      }}>
        {/* Header */}
        <div style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
          padding: "20px 16px 24px", color: "#fff",
          borderRadius: "0 0 28px 28px",
          boxShadow: "0 8px 32px rgba(102,126,234,0.3)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.85, letterSpacing: 1, textTransform: "uppercase" }}>Aug 17 – 29, 2026</div>
              <h1 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 26, margin: "4px 0 0", fontWeight: 400 }}>{data.trip}</h1>
            </div>
            <div className="no-print" style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <button className="hdr-icon-btn" onClick={() => setBulkGPSOpen(true)} title="Bulk Edit GPS">📍</button>
              <button className="hdr-icon-btn" onClick={handlePrint} title="Export PDF">📄</button>
            </div>
          </div>
        </div>

        {/* Day Tabs */}
        <div className="no-print" ref={tabsRef} style={{
          display: "flex", gap: 8, overflowX: "auto", padding: "16px 16px 8px",
          scrollbarWidth: "none", WebkitOverflowScrolling: "touch",
        }}>
          {data.days.map((d, i) => (
            <button key={i} className={`tab-btn ${i === activeDay ? "active" : ""}`}
              onClick={() => { setActiveDay(i); setExpandedId(null); setEditAccom(false); setViewMode("timeline"); }}>
              {d.label}
            </button>
          ))}
        </div>

        {/* Day Title + Weather + Accommodation */}
        <div style={{ padding: "8px 16px 0" }}>
          <h2 style={{ fontSize: 22, fontWeight: 900, color: "#1a1a2e", margin: "8px 0 2px" }}>{day.title}</h2>
          {weatherAct && (
            <WeatherWidget lat={weatherAct.lat} lng={weatherAct.lng} date={day.date} />
          )}
          <div style={{ marginTop: 8 }}>
            {editAccom ? (
              <div style={{
                display: "flex", alignItems: "center", gap: 6,
                background: "linear-gradient(135deg, #f8f0ff, #f0f0ff)", borderRadius: 10, padding: "4px 6px",
              }}>
                <span style={{ fontSize: 16, flexShrink: 0, paddingLeft: 6 }}>🏕️</span>
                <input
                  ref={accomRef}
                  value={accomDraft}
                  onChange={e => setAccomDraft(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { updateAccommodation(activeDay, accomDraft); setEditAccom(false); } }}
                  placeholder="Enter accommodation..."
                  style={{ flex: 1, border: "none", background: "transparent", fontSize: 13, fontWeight: 700, color: "#764ba2", fontFamily: "'Nunito', sans-serif", outline: "none", padding: "6px 4px" }}
                  autoFocus
                />
                <button onClick={() => { updateAccommodation(activeDay, accomDraft); setEditAccom(false); }}
                  style={{ background: "#764ba2", color: "#fff", border: "none", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'Nunito', sans-serif", flexShrink: 0 }}>Save</button>
                <button onClick={() => setEditAccom(false)}
                  style={{ background: "#eee", color: "#888", border: "none", borderRadius: 8, padding: "6px 8px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'Nunito', sans-serif", flexShrink: 0 }}>✕</button>
              </div>
            ) : (
              <div
                onClick={() => { setAccomDraft(day.accommodation || ""); setEditAccom(true); }}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6,
                  background: "linear-gradient(135deg, #f8f0ff, #f0f0ff)", borderRadius: 10,
                  padding: "6px 12px", fontSize: 13, fontWeight: 700, color: "#764ba2",
                  cursor: "pointer", transition: "all 0.15s", border: "1.5px dashed transparent",
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "#764ba2"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "transparent"}
              >
                🏕️ {day.accommodation || "Add accommodation..."}
                <span style={{ fontSize: 11, opacity: 0.5, marginLeft: 2 }}>✏️</span>
              </div>
            )}
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="no-print" style={{ display: "flex", gap: 8, padding: "10px 16px 0" }}>
          <button className={`view-toggle ${viewMode === "timeline" ? "active" : ""}`} onClick={() => setViewMode("timeline")}>
            📋 Timeline
          </button>
          <button className={`view-toggle ${viewMode === "map" ? "active" : ""}`} onClick={() => setViewMode("map")}>
            🗺️ Map
          </button>
        </div>

        {/* Map View */}
        {viewMode === "map" && (
          <div style={{ padding: "0 16px" }}>
            <MapView activities={sorted} />
          </div>
        )}

        {/* Timeline View */}
        {viewMode === "timeline" && (
          <div style={{ padding: "12px 16px" }}>
            {sorted.map((act, i) => {
              const cat = CATEGORIES[act.category] || CATEGORIES.activity;
              const expanded = expandedId === act.id;
              return (
                <div key={act.id} className="activity-card" style={{ animationDelay: `${i * 0.06}s`, display: "flex", gap: 12, marginBottom: 12 }}>
                  <div style={{ width: 52, flexShrink: 0, textAlign: "right", paddingTop: 12 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#1a1a2e" }}>
                      {formatTime(act.time) ? formatTime(act.time).split(" ")[0] : "TBD"}
                    </div>
                    <div style={{ fontSize: 10, fontWeight: 600, color: "#999" }}>
                      {formatTime(act.time) ? formatTime(act.time).split(" ")[1] : ""}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 20, flexShrink: 0 }}>
                    <div style={{ width: 14, height: 14, borderRadius: "50%", background: cat.color, border: "3px solid #fff", boxShadow: `0 0 0 2px ${cat.color}40`, marginTop: 14, flexShrink: 0 }} />
                    {i < sorted.length - 1 && (
                      <div style={{ width: 2, flex: 1, background: `linear-gradient(${cat.color}60, ${(CATEGORIES[sorted[i + 1]?.category] || CATEGORIES.activity).color}60)`, marginTop: 4 }} />
                    )}
                  </div>
                  <div style={{
                    flex: 1, background: "#fff", borderRadius: 14, padding: "12px 14px",
                    border: `2px solid ${cat.color}20`,
                    boxShadow: expanded ? `0 6px 20px ${cat.color}25` : "0 2px 8px rgba(0,0,0,0.04)",
                    cursor: "pointer", transition: "all 0.2s",
                  }} onClick={() => setExpandedId(expanded ? null : act.id)}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: 16, marginRight: 6 }}>{cat.emoji}</span>
                        <span style={{ fontWeight: 800, fontSize: 15, color: "#1a1a2e" }}>{act.name}</span>
                        {act.duration > 0 && (
                          <span style={{ fontSize: 11, color: "#999", fontWeight: 600, marginLeft: 6 }}>
                            {act.duration >= 60 ? `${Math.floor(act.duration / 60)}h${act.duration % 60 ? act.duration % 60 + "m" : ""}` : `${act.duration}m`}
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: 11, color: "#aaa", transform: expanded ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }}>▼</span>
                    </div>
                    {expanded && (
                      <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px dashed #eee" }}>
                        {act.address && <div style={{ fontSize: 13, color: "#666", marginBottom: 6 }}>📍 {act.address}</div>}
                        {act.openingHours && <div style={{ fontSize: 13, color: "#666", marginBottom: 6 }}>🕐 {act.openingHours}</div>}
                        {act.notes && <div style={{ fontSize: 13, color: "#888", marginBottom: 8, fontStyle: "italic" }}>💡 {act.notes}</div>}
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                          {act.lat && act.lng && (
                            <a href={mapsUrl(act.name, act.lat, act.lng)} target="_blank" rel="noopener noreferrer" className="map-btn" onClick={e => e.stopPropagation()}>
                              📍 Open Maps
                            </a>
                          )}
                          <button className="map-btn" style={{ background: "#FF9800" }} onClick={e => { e.stopPropagation(); setEditModal({ ...act, dayIdx: activeDay }); }}>
                            ✏️ Edit
                          </button>
                          <button className="map-btn" style={{ background: "#ef5350" }} onClick={e => { e.stopPropagation(); deleteActivity(activeDay, act.id); setExpandedId(null); }}>
                            🗑️
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {sorted.length === 0 && (
              <div style={{ textAlign: "center", padding: 40, color: "#aaa", fontSize: 15, fontWeight: 600 }}>
                No activities yet — tap + to add one! ✨
              </div>
            )}
          </div>
        )}

        {/* FAB */}
        <button className="no-print" style={{
          position: "fixed", bottom: 80, right: 24, width: 56, height: 56, borderRadius: "50%",
          background: "linear-gradient(135deg, #667eea, #764ba2)", color: "#fff", border: "none", fontSize: 28,
          boxShadow: "0 6px 20px rgba(102,126,234,0.5)", cursor: "pointer", zIndex: 100, transition: "transform 0.15s",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
          onClick={() => setAddModal(true)}
          onMouseDown={e => e.currentTarget.style.transform = "scale(0.9)"}
          onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
        >+</button>

        {/* Reset */}
        <div className="no-print" style={{ textAlign: "center", padding: "24px 16px 0" }}>
          <button onClick={resetData} style={{
            background: "none", border: "1px solid #ddd", borderRadius: 10,
            padding: "8px 16px", fontSize: 12, color: "#aaa", cursor: "pointer",
            fontFamily: "'Nunito', sans-serif", fontWeight: 600,
          }}>↻ Reset to Original Itinerary</button>
        </div>

        {/* Modals */}
        <EditActivityModal
          activity={editModal}
          onClose={() => setEditModal(null)}
          onSave={(updates) => { updateActivity(editModal.dayIdx, editModal.id, updates); setEditModal(null); }}
        />
        <AddActivityModal
          open={addModal}
          onClose={() => setAddModal(false)}
          onAdd={(newAct) => { addActivity(activeDay, newAct); setAddModal(false); }}
        />
        <BulkGPSModal
          key={bulkGPSOpen ? "open" : "closed"}
          open={bulkGPSOpen}
          onClose={() => setBulkGPSOpen(false)}
          data={data}
          onSave={applyBulkGPS}
        />
      </div>
    </>
  );
}

function EditActivityModal({ activity, onClose, onSave }) {
  const [form, setForm] = useState({});
  useEffect(() => { if (activity) setForm({ ...activity }); }, [activity]);
  if (!activity) return null;
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <Modal open={true} onClose={onClose} title="Edit Activity">
      <FieldInput label="Name" value={form.name || ""} onChange={v => set("name", v)} />
      <FieldInput label="Time (HH:MM)" value={form.time || ""} onChange={v => set("time", v)} placeholder="14:30" />
      <FieldInput label="Duration (minutes)" value={form.duration || ""} onChange={v => set("duration", parseInt(v) || 0)} type="number" />
      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: "#666", textTransform: "uppercase", letterSpacing: 0.5, fontFamily: "'Nunito', sans-serif" }}>Category</label>
        <select className="cat-select" value={form.category || "activity"} onChange={e => set("category", e.target.value)} style={{ marginTop: 4 }}>
          {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v.emoji} {k}</option>)}
        </select>
      </div>
      <FieldInput label="Address" value={form.address || ""} onChange={v => set("address", v)} />
      <FieldInput label="Opening Hours" value={form.openingHours || ""} onChange={v => set("openingHours", v)} />
      <FieldInput label="Latitude" value={form.lat || ""} onChange={v => set("lat", parseFloat(v) || 0)} />
      <FieldInput label="Longitude" value={form.lng || ""} onChange={v => set("lng", parseFloat(v) || 0)} />
      <FieldInput label="Notes" value={form.notes || ""} onChange={v => set("notes", v)} />
      <button onClick={() => onSave(form)} style={{
        width: "100%", padding: "14px", border: "none", borderRadius: 12,
        background: "linear-gradient(135deg, #667eea, #764ba2)", color: "#fff",
        fontSize: 16, fontWeight: 800, fontFamily: "'Nunito', sans-serif", cursor: "pointer", marginTop: 8,
      }}>Save Changes ✨</button>
    </Modal>
  );
}

function AddActivityModal({ open, onClose, onAdd }) {
  const empty = { name: "", time: "", duration: 60, category: "sightseeing", address: "", openingHours: "", lat: 0, lng: 0, notes: "" };
  const [form, setForm] = useState(empty);
  useEffect(() => { if (open) setForm(empty); }, [open]);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <Modal open={open} onClose={onClose} title="Add Activity">
      <FieldInput label="Name" value={form.name} onChange={v => set("name", v)} placeholder="e.g. Milford Sound Cruise" />
      <FieldInput label="Time (HH:MM)" value={form.time} onChange={v => set("time", v)} placeholder="14:30" />
      <FieldInput label="Duration (minutes)" value={form.duration} onChange={v => set("duration", parseInt(v) || 0)} type="number" />
      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: "#666", textTransform: "uppercase", letterSpacing: 0.5, fontFamily: "'Nunito', sans-serif" }}>Category</label>
        <select className="cat-select" value={form.category} onChange={e => set("category", e.target.value)} style={{ marginTop: 4 }}>
          {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v.emoji} {k}</option>)}
        </select>
      </div>
      <FieldInput label="Address" value={form.address} onChange={v => set("address", v)} />
      <FieldInput label="Opening Hours" value={form.openingHours} onChange={v => set("openingHours", v)} />
      <FieldInput label="Latitude" value={form.lat} onChange={v => set("lat", parseFloat(v) || 0)} />
      <FieldInput label="Longitude" value={form.lng} onChange={v => set("lng", parseFloat(v) || 0)} />
      <FieldInput label="Notes" value={form.notes} onChange={v => set("notes", v)} />
      <button onClick={() => { if (form.name) onAdd(form); }} style={{
        width: "100%", padding: "14px", border: "none", borderRadius: 12,
        background: "linear-gradient(135deg, #667eea, #764ba2)", color: "#fff",
        fontSize: 16, fontWeight: 800, fontFamily: "'Nunito', sans-serif",
        cursor: "pointer", marginTop: 8, opacity: form.name ? 1 : 0.5,
      }}>Add to Itinerary ✨</button>
    </Modal>
  );
}
