import { useState, useEffect } from "react";

const EXPENSES_KEY = "nz-expenses-2026";

const CATS = {
  flight:        { emoji: "✈️",  color: "#FF6B6B", label: "Flight" },
  accommodation: { emoji: "🏕️",  color: "#9B59B6", label: "Accommodation" },
  food:          { emoji: "🍽️",  color: "#F39C12", label: "Food" },
  activity:      { emoji: "🎯",  color: "#3498DB", label: "Activity" },
  transport:     { emoji: "🚐",  color: "#00BCD4", label: "Transport" },
  shopping:      { emoji: "🛍️",  color: "#E91E63", label: "Shopping" },
  other:         { emoji: "💰",  color: "#95A5A6", label: "Other" },
};

function fmtDate(str) {
  if (!str) return "";
  return new Date(str + "T00:00:00").toLocaleDateString("en-NZ", {
    weekday: "short", day: "numeric", month: "short",
  });
}

export default function HomePage() {
  const [expenses, setExpenses] = useState(null);
  const [addOpen, setAddOpen]   = useState(false);
  const [editExp, setEditExp]   = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get(EXPENSES_KEY);
        setExpenses(r?.value ? JSON.parse(r.value) : []);
      } catch { setExpenses([]); }
    })();
  }, []);

  useEffect(() => {
    if (expenses !== null)
      window.storage.set(EXPENSES_KEY, JSON.stringify(expenses)).catch(() => {});
  }, [expenses]);

  const save = (exp) => {
    if (exp.id) {
      setExpenses(p => p.map(e => e.id === exp.id ? exp : e));
    } else {
      setExpenses(p => [...p, { ...exp, id: `exp-${Date.now()}` }]);
    }
  };

  const del = (id) => setExpenses(p => p.filter(e => e.id !== id));

  if (!expenses) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "linear-gradient(135deg,#667eea,#764ba2)", color: "#fff", fontFamily: "'Nunito',sans-serif", fontSize: 20 }}>
        Loading... 💸
      </div>
    );
  }

  const total   = expenses.reduce((s, e) => s + e.amount, 0);
  const maxCat  = Math.max(1, ...Object.keys(CATS).map(c => expenses.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0)));
  const byCat   = Object.entries(CATS)
    .map(([key, meta]) => ({ key, ...meta, total: expenses.filter(e => e.category === key).reduce((s, e) => s + e.amount, 0) }))
    .filter(c => c.total > 0)
    .sort((a, b) => b.total - a.total);

  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  const groups = sorted.reduce((acc, e) => { (acc[e.date] ??= []).push(e); return acc; }, {});

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Fredoka+One&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes pop { 0%{transform:scale(0.95);opacity:0} 100%{transform:scale(1);opacity:1} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes slideUp { from{transform:translateY(100%)} to{transform:translateY(0)} }
        .exp-row { animation: pop 0.25s ease forwards; opacity: 0; }
      `}</style>

      <div style={{ minHeight: "100vh", background: "linear-gradient(180deg,#f8faff 0%,#fff5f5 30%,#f0fffe 60%,#fef9ff 100%)", fontFamily: "'Nunito',sans-serif", maxWidth: 480, margin: "0 auto", paddingBottom: 100 }}>

        {/* ── Header ── */}
        <div style={{ background: "linear-gradient(135deg,#667eea 0%,#764ba2 50%,#f093fb 100%)", padding: "20px 16px 28px", color: "#fff", borderRadius: "0 0 28px 28px", boxShadow: "0 8px 32px rgba(102,126,234,0.3)" }}>
          <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.85, letterSpacing: 1, textTransform: "uppercase" }}>NZ South Island · Aug 2026</div>
          <h1 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 26, margin: "4px 0 16px", fontWeight: 400 }}>Budget Tracker 💸</h1>

          {/* Total card */}
          <div style={{ background: "rgba(255,255,255,0.18)", backdropFilter: "blur(8px)", borderRadius: 18, padding: "16px 20px", border: "1px solid rgba(255,255,255,0.25)" }}>
            <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.8, letterSpacing: 0.8, textTransform: "uppercase" }}>Total Spent</div>
            <div style={{ fontSize: 38, fontWeight: 900, letterSpacing: -1, margin: "4px 0 2px" }}>
              NZ${total.toLocaleString("en-NZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div style={{ fontSize: 13, opacity: 0.75 }}>
              {expenses.length === 0 ? "No expenses yet" : `${expenses.length} expense${expenses.length === 1 ? "" : "s"}`}
            </div>
          </div>
        </div>

        {/* ── Category breakdown ── */}
        {byCat.length > 0 && (
          <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 18, padding: "16px 18px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#aaa", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 14 }}>By Category</div>
            {byCat.map(c => (
              <div key={c.key} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#333" }}>{c.emoji} {c.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 900, color: c.color }}>NZ${c.total.toFixed(2)}</span>
                </div>
                <div style={{ height: 7, background: "#f0f0f5", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(c.total / maxCat) * 100}%`, background: c.color, borderRadius: 4, transition: "width 0.5s ease" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Expense list ── */}
        <div style={{ padding: "16px 16px 0" }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#aaa", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 12 }}>Expenses</div>

          {Object.keys(groups).length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 20px", color: "#ccc" }}>
              <div style={{ fontSize: 44, marginBottom: 12 }}>💸</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#bbb" }}>No expenses yet</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>Tap + to log your first one</div>
            </div>
          ) : (
            Object.entries(groups).map(([date, exps]) => (
              <div key={date} style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#aaa", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 }}>
                  {fmtDate(date)}
                </div>
                <div style={{ background: "#fff", borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                  {exps.map((exp, i) => {
                    const cat = CATS[exp.category] ?? CATS.other;
                    return (
                      <div key={exp.id} className="exp-row" style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", borderBottom: i < exps.length - 1 ? "1px solid #f5f5f5" : "none", animationDelay: `${i * 0.04}s` }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: cat.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                          {cat.emoji}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 800, fontSize: 14, color: "#1a1a2e", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {exp.description || cat.label}
                          </div>
                          <div style={{ fontSize: 11, color: "#bbb", fontWeight: 600, marginTop: 1 }}>{cat.label}</div>
                        </div>
                        <div style={{ fontWeight: 900, fontSize: 15, color: cat.color, flexShrink: 0 }}>
                          NZ${exp.amount.toFixed(2)}
                        </div>
                        <button onClick={() => setEditExp(exp)} style={{ background: "none", border: "none", fontSize: 14, cursor: "pointer", color: "#ccc", padding: 4, flexShrink: 0 }}>✏️</button>
                        <button onClick={() => del(exp.id)} style={{ background: "none", border: "none", fontSize: 14, cursor: "pointer", color: "#ccc", padding: 4, flexShrink: 0 }}>🗑️</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* ── FAB ── */}
        <button style={{ position: "fixed", bottom: 80, right: 24, width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg,#667eea,#764ba2)", color: "#fff", border: "none", fontSize: 28, boxShadow: "0 6px 20px rgba(102,126,234,0.5)", cursor: "pointer", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setAddOpen(true)}
          onMouseDown={e => e.currentTarget.style.transform = "scale(0.9)"}
          onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
        >+</button>

        <ExpenseModal open={addOpen} onClose={() => setAddOpen(false)} onSave={exp => { save(exp); setAddOpen(false); }} />
        <ExpenseModal open={!!editExp} expense={editExp} onClose={() => setEditExp(null)} onSave={exp => { save(exp); setEditExp(null); }} />
      </div>
    </>
  );
}

// ── Add / Edit modal ──
function ExpenseModal({ open, onClose, onSave, expense }) {
  const blank = { description: "", amount: "", category: "food", date: "2026-08-17" };
  const [form, setForm] = useState(blank);

  useEffect(() => {
    if (open) setForm(expense ? { ...expense, amount: String(expense.amount) } : blank);
  }, [open]); // eslint-disable-line

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  if (!open) return null;

  const valid = form.date && parseFloat(form.amount) > 0;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "flex-end", justifyContent: "center", animation: "fadeIn 0.2s ease" }} onClick={onClose}>
      <div style={{ background: "#fff", borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 480, padding: "24px 20px 40px", boxShadow: "0 -8px 40px rgba(0,0,0,0.15)", animation: "slideUp 0.25s ease", maxHeight: "90vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontFamily: "'Nunito',sans-serif", fontWeight: 800, fontSize: 18, color: "#1a1a2e" }}>{expense ? "Edit Expense" : "Add Expense"}</h3>
          <button onClick={onClose} style={{ background: "#f0f0f0", border: "none", borderRadius: 20, width: 32, height: 32, fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
        </div>

        {/* Amount */}
        <Field label="Amount (NZD)">
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "#999", fontWeight: 700, pointerEvents: "none" }}>NZ$</span>
            <input autoFocus type="number" value={form.amount} onChange={e => set("amount", e.target.value)} placeholder="0.00" step="0.01" min="0" style={{ ...inp, paddingLeft: 44 }} />
          </div>
        </Field>

        {/* Category chips */}
        <Field label="Category">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 2 }}>
            {Object.entries(CATS).map(([key, cat]) => (
              <button key={key} onClick={() => set("category", key)} style={{ padding: "7px 13px", border: "2px solid", borderColor: form.category === key ? cat.color : "#e8e8e8", borderRadius: 20, fontSize: 13, fontWeight: 700, background: form.category === key ? cat.color + "18" : "#fff", color: form.category === key ? cat.color : "#aaa", cursor: "pointer", fontFamily: "'Nunito',sans-serif", transition: "all 0.15s" }}>
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>
        </Field>

        {/* Description */}
        <Field label="Description">
          <input type="text" value={form.description} onChange={e => set("description", e.target.value)} placeholder="e.g. Fairlie Bakehouse pies" style={inp} />
        </Field>

        {/* Date */}
        <Field label="Date" last>
          <input type="date" value={form.date} onChange={e => set("date", e.target.value)} min="2026-08-17" max="2026-08-29" style={inp} />
        </Field>

        <button onClick={() => { if (valid) onSave({ ...form, amount: parseFloat(form.amount), id: expense?.id }); }}
          style={{ width: "100%", padding: "14px", border: "none", borderRadius: 12, background: valid ? "linear-gradient(135deg,#667eea,#764ba2)" : "#e0e0e0", color: "#fff", fontSize: 16, fontWeight: 800, fontFamily: "'Nunito',sans-serif", cursor: valid ? "pointer" : "default", transition: "background 0.2s" }}>
          {expense ? "Save Changes ✨" : "Add Expense ✨"}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children, last }) {
  return (
    <div style={{ marginBottom: last ? 20 : 14 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: 0.5, fontFamily: "'Nunito',sans-serif", marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

const inp = { width: "100%", padding: "10px 12px", border: "2px solid #e8e8e8", borderRadius: 10, fontSize: 15, fontFamily: "'Nunito',sans-serif", outline: "none", boxSizing: "border-box" };
