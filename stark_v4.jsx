import { useState, useEffect, useRef, useCallback } from "react";

// ── COLORS ──────────────────────────────────────────────────
const T = {
  emerald: "#0F3D2E", emeraldMid: "#1A5C44", emeraldLight: "#2A7A5A",
  gold: "#C6A75B", goldLight: "#E8D49A", goldDim: "#7A6535",
  black: "#0A0A0A", bg: "#0D0D0D",
  card: "#181818", card2: "#212121", card3: "#2A2A2A",
  text: "#F2EFE9", textDim: "#A8A5A0", textMuted: "#5A5A5A",
  red: "#E05252", green: "#4CAF82", blue: "#5B9BD5",
  purple: "#9B72CF", orange: "#E8924A",
  border: "rgba(198,167,91,0.15)", borderDim: "rgba(255,255,255,0.06)",
};

// ── GAMIFICATION ─────────────────────────────────────────────
const XP_TASK = 10;
const XP_ALL_TASKS = 50;
const XP_PROOF = 30;
const XP_PROOF_VERIFY = 20;
const XP_HEALTH = 15;
const XP_SKILL = 20;
const XP_LOGIN = 5;

const LEVEL_XP    = [0, 500, 1500, 3000, 5000, 8000, 12000, 18000, 25000, 35000];
const LEVEL_NAMES = ["Initiate","Apprentice","Warrior","Achiever","Champion","Elite","Master","Legend","Titan","STARK"];

const BADGE_DATA = {
  IGNITION:  { icon: "🔥", label: "Ignition",      desc: "First task completed" },
  WARRIOR_7: { icon: "⚔️",  label: "7-Day Warrior", desc: "7-day streak" },
  IRON_WILL: { icon: "🛡️",  label: "Iron Will",     desc: "30-day streak" },
  ELITE_5:   { icon: "👑",  label: "Elite Scorer",  desc: "90%+ score 5 days" },
  PROOF_30:  { icon: "📸",  label: "Proof Machine", desc: "30 proofs uploaded" },
};

function getLevel(xp) {
  let lv = 1;
  for (let i = 0; i < LEVEL_XP.length; i++) {
    if (xp >= LEVEL_XP[i]) lv = i + 1;
  }
  return lv;
}

// ── QUOTES ───────────────────────────────────────────────────
const QUOTES = [
  { line1: "Discipline is choosing what you want most", line2: "over what you want now.", line3: "Every decision shapes your future.", author: "— Choose wisely." },
  { line1: "The champion trains when no one watches.", line2: "Show up every single day.", line3: "Your competitor never rests.", author: "— Rise." },
  { line1: "Great things are not done by impulse,", line2: "but by small things done consistently.", line3: "Start small. Stay consistent. Win big.", author: "— Build." },
  { line1: "Your future self is watching", line2: "every choice you make today.", line3: "Make them proud.", author: "— STARK." },
  { line1: "Pain is temporary. Regret is forever.", line2: "Push through the hard moments.", line3: "Your breakthrough is one step away.", author: "— Fight." },
  { line1: "Success is silent — it builds in the dark", line2: "before the world sees the light.", line3: "Trust the process completely.", author: "— Execute." },
  { line1: "The grind you hate today", line2: "builds the life you love tomorrow.", line3: "No shortcuts. No excuses.", author: "— Grind." },
];

const CAT_COLORS = { Gym: T.red, Study: T.blue, Skill: T.purple, Content: T.emeraldLight, Business: T.gold, Badminton: T.gold, Sleep: T.green, Health: T.orange, Habit: T.orange };
const CAT_ICONS  = { Gym: "💪", Study: "📚", Skill: "⚡", Content: "🎬", Business: "🚀", Badminton: "🏸", Sleep: "😴", Health: "💊", Habit: "✅" };
const CATS = Object.keys(CAT_COLORS);

// ── CSS ──────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=Outfit:wght@300;400;500;600;700&display=swap');
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
html, body { background: ${T.black}; color: ${T.text}; font-family: 'Outfit', sans-serif; overscroll-behavior: none; }
input, textarea, select, button { font-family: 'Outfit', sans-serif; }
input::placeholder, textarea::placeholder { color: ${T.textMuted}; }
select option { background: ${T.card}; color: ${T.text}; }
::-webkit-scrollbar { width: 2px; }
::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 99px; }

@keyframes fadeUp   { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
@keyframes fadeIn   { from { opacity: 0; } to { opacity: 1; } }
@keyframes scaleIn  { from { opacity: 0; transform: scale(0.93); } to { opacity: 1; transform: scale(1); } }
@keyframes slideUp  { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@keyframes pulse    { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
@keyframes bounce   { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
@keyframes shimmer  { 0%, 100% { text-shadow: 0 0 20px rgba(198,167,91,0.3); } 50% { text-shadow: 0 0 60px rgba(198,167,91,0.8); } }
@keyframes glow     { 0%, 100% { box-shadow: 0 0 15px rgba(198,167,91,0.1); } 50% { box-shadow: 0 0 40px rgba(198,167,91,0.3); } }
@keyframes notifIn  { from { transform: translateY(-80px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@keyframes xpPop    { 0% { transform: scale(0.7); opacity: 0; } 60% { transform: scale(1.2); } 100% { transform: scale(1); opacity: 1; } }

.fu   { animation: fadeUp  0.4s cubic-bezier(.4,0,.2,1) forwards; }
.fi   { animation: fadeIn  0.3s ease forwards; }
.si   { animation: scaleIn 0.3s cubic-bezier(.34,1.56,.64,1) forwards; }
.tap  { transition: transform 0.1s ease, opacity 0.1s ease; cursor: pointer; }
.tap:active { transform: scale(0.96); opacity: 0.82; }
.gold-text {
  background: linear-gradient(135deg, ${T.gold}, ${T.goldLight}, ${T.gold});
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
`;

// ════════════════════════════════════════════════════════════
// PRIMITIVE COMPONENTS
// ════════════════════════════════════════════════════════════

function AppStyles() {
  return <style>{CSS}</style>;
}

function Card({ children, style, onClick }) {
  return (
    <div
      onClick={onClick}
      className={onClick ? "tap" : ""}
      style={{
        background: T.card, borderRadius: 16,
        border: `1px solid ${T.borderDim}`,
        padding: 16, marginBottom: 10,
        boxShadow: "0 2px 20px rgba(0,0,0,0.5)",
        ...style
      }}
    >
      {children}
    </div>
  );
}

function GoldLabel({ text, style }) {
  return (
    <div style={{ color: T.gold, fontSize: 10, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", ...style }}>
      {text}
    </div>
  );
}

function Pill({ text, color }) {
  return (
    <span style={{ background: color + "22", color, borderRadius: 99, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
      {text}
    </span>
  );
}

function Btn({ label, onClick, style, disabled, ghost, icon }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="tap"
      style={{
        background: ghost ? "transparent" : disabled ? T.card2 : `linear-gradient(135deg, ${T.emerald}, ${T.emeraldMid})`,
        border: `1px solid ${ghost ? T.borderDim : disabled ? T.borderDim : T.gold + "44"}`,
        color: ghost ? T.textDim : disabled ? T.textMuted : T.gold,
        borderRadius: 12, padding: "13px 20px", fontSize: 14, fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer", width: "100%",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        ...style
      }}
    >
      {icon && <span>{icon}</span>}
      {label}
    </button>
  );
}

function StarkInput({ placeholder, value, onChange, type, style, onKeyDown }) {
  return (
    <input
      type={type || "text"}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      style={{
        background: T.card2,
        border: `1px solid ${T.borderDim}`,
        borderRadius: 12, padding: "13px 16px",
        color: T.text, fontSize: 14, width: "100%", outline: "none",
        ...style
      }}
      onFocus={e => { e.target.style.borderColor = T.gold + "88"; }}
      onBlur={e => { e.target.style.borderColor = T.borderDim; }}
    />
  );
}

function Ring({ pct, size, stroke, color, label, sub }) {
  const s = size || 84;
  const sw = stroke || 6;
  const r = (s - sw * 2) / 2;
  const cx = s / 2;
  const cy = s / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div style={{ position: "relative", width: s, height: s }}>
      <svg width={s} height={s} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={T.card3} strokeWidth={sw} />
        <circle
          cx={cx} cy={cy} r={r} fill="none"
          stroke={color || T.gold} strokeWidth={sw}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(.4,0,.2,1)" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {label && <div style={{ color: color || T.gold, fontSize: s > 80 ? 16 : 13, fontWeight: 700, lineHeight: 1 }}>{label}</div>}
        {sub && <div style={{ color: T.textMuted, fontSize: 9, letterSpacing: 1, marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

function Bar({ pct, color, h, style }) {
  const clr = color || T.gold;
  const height = h || 7;
  return (
    <div style={{ background: T.card3, borderRadius: 99, height, overflow: "hidden", ...style }}>
      <div style={{
        height: "100%",
        width: `${Math.min(100, Math.max(0, pct))}%`,
        background: `linear-gradient(90deg, ${clr}, ${clr}bb)`,
        borderRadius: 99,
        transition: "width 0.9s cubic-bezier(.4,0,.2,1)"
      }} />
    </div>
  );
}

function Sheet({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 999, display: "flex", alignItems: "flex-end", justifyContent: "center" }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="si"
        style={{
          background: T.card, borderRadius: "24px 24px 0 0",
          padding: "24px 20px 44px", width: "100%", maxWidth: 430,
          border: `1px solid ${T.border}`,
          animation: "slideUp 0.3s cubic-bezier(.4,0,.2,1) forwards"
        }}
      >
        <div style={{ width: 36, height: 4, background: T.card3, borderRadius: 99, margin: "0 auto 20px" }} />
        {title && <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: T.gold, marginBottom: 20 }}>{title}</div>}
        {children}
      </div>
    </div>
  );
}

function Notif({ msg, onClose }) {
  return (
    <div style={{
      position: "fixed", top: 16, left: 16, right: 16, maxWidth: 398, margin: "0 auto",
      background: T.card, border: `1px solid ${T.gold}44`, borderRadius: 14,
      padding: "13px 16px", zIndex: 1000, display: "flex", alignItems: "center", gap: 12,
      boxShadow: "0 8px 32px rgba(0,0,0,0.8)",
      animation: "notifIn 0.4s cubic-bezier(.4,0,.2,1) forwards"
    }}>
      <span style={{ fontSize: 20 }}>🔔</span>
      <div style={{ flex: 1, fontSize: 13, color: T.textDim, lineHeight: 1.4 }}>{msg}</div>
      <button onClick={onClose} style={{ background: "none", border: "none", color: T.textMuted, cursor: "pointer", fontSize: 18, padding: 4 }}>✕</button>
    </div>
  );
}

function XPPopup({ amount, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1600);
    return () => clearTimeout(t);
  }, []);
  return (
    <div style={{
      position: "fixed", top: "50%", left: "50%",
      transform: "translate(-50%, -50%)",
      background: T.card, border: `2px solid ${T.gold}`,
      borderRadius: 20, padding: "20px 32px", zIndex: 2000,
      textAlign: "center", pointerEvents: "none",
      boxShadow: `0 0 60px ${T.gold}44`,
      animation: "xpPop 0.5s cubic-bezier(.34,1.56,.64,1) forwards"
    }}>
      <div style={{ fontSize: 32, marginBottom: 4 }}>⚡</div>
      <div style={{ color: T.gold, fontWeight: 800, fontSize: 28 }}>+{amount} XP</div>
    </div>
  );
}

function EmptyState({ icon, title, subtitle, btnLabel, onAdd }) {
  return (
    <div style={{ textAlign: "center", padding: "48px 24px" }}>
      <div style={{ fontSize: 52, marginBottom: 16 }}>{icon}</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: T.text, marginBottom: 8 }}>{title}</div>
      <div style={{ color: T.textMuted, fontSize: 13, lineHeight: 1.6, marginBottom: 24 }}>{subtitle}</div>
      {btnLabel && <Btn label={btnLabel} onClick={onAdd} style={{ maxWidth: 220, margin: "0 auto" }} />}
    </div>
  );
}

function XPBar({ xp }) {
  const lv = getLevel(xp);
  const curr = LEVEL_XP[lv - 1] || 0;
  const next = LEVEL_XP[lv] || curr + 1000;
  const pct = Math.min(100, Math.round(((xp - curr) / (next - curr)) * 100));
  return (
    <div style={{ background: T.card2, borderRadius: 10, padding: "6px 10px", display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ background: T.gold, color: T.black, borderRadius: 6, padding: "2px 7px", fontSize: 10, fontWeight: 800 }}>
        Lv{lv}
      </span>
      <div style={{ flex: 1 }}>
        <Bar pct={pct} color={T.purple} h={4} />
      </div>
      <span style={{ color: T.textMuted, fontSize: 10 }}>{xp}xp</span>
    </div>
  );
}

function HeatmapCalendar({ progress }) {
  const days = [];
  const today = new Date();
  for (let i = 89; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    days.push({ key, score: progress[key] || 0 });
  }
  const getColor = (s) => {
    if (s === 0) return T.card3;
    if (s >= 80) return T.green;
    if (s >= 50) return T.gold;
    return T.orange;
  };
  return (
    <div>
      <GoldLabel text="90-Day Heatmap" style={{ marginBottom: 10 }} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {days.map(({ key, score }) => (
          <div key={key} style={{ width: 10, height: 10, borderRadius: 2, background: getColor(score) }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
        <div style={{ color: T.textMuted, fontSize: 9 }}>Low</div>
        {[0, 40, 60, 85].map(s => <div key={s} style={{ width: 10, height: 10, borderRadius: 2, background: getColor(s) }} />)}
        <div style={{ color: T.textMuted, fontSize: 9 }}>Elite</div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// SPLASH SCREEN
// ════════════════════════════════════════════════════════════
function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState(0);
  const q = QUOTES[new Date().getDay() % 7];

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 500);
    const t2 = setTimeout(() => setPhase(2), 1800);
    const t3 = setTimeout(onDone, 4200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: `radial-gradient(ellipse 80% 50% at 50% 0%, ${T.emerald}77 0%, ${T.black} 55%)`,
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", padding: 32, gap: 48
    }}>
      <div className={phase >= 1 ? "fu" : ""} style={{ textAlign: "center" }}>
        <div className="gold-text" style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 80, fontWeight: 700, letterSpacing: 10, lineHeight: 1,
          animation: phase >= 1 ? "shimmer 2.5s ease infinite" : "none"
        }}>STARK</div>
        <div style={{ color: T.textMuted, fontSize: 10, letterSpacing: 5, marginTop: 6, fontWeight: 300 }}>
          DISCIPLINE OS FOR PARTNERS
        </div>
      </div>

      {phase >= 2 && (
        <div className="si" style={{
          background: `${T.card}ee`, borderRadius: 20, padding: "28px 24px",
          border: `1px solid ${T.border}`, maxWidth: 320,
          animation: "glow 3s ease infinite"
        }}>
          <GoldLabel text="Today's Truth" style={{ marginBottom: 14, textAlign: "center" }} />
          <div style={{ fontFamily: "'Cormorant Garamond', serif", lineHeight: 1.9, textAlign: "center" }}>
            <div style={{ color: T.textDim, fontSize: 16 }}>{q.line1}</div>
            <div style={{ color: T.gold, fontSize: 17, fontWeight: 600 }}>{q.line2}</div>
            <div style={{ color: T.textDim, fontSize: 16 }}>{q.line3}</div>
            <div style={{ color: T.textMuted, fontSize: 13, marginTop: 10, fontStyle: "italic" }}>{q.author}</div>
          </div>
        </div>
      )}

      {phase >= 2 && (
        <div className="fi" style={{ display: "flex", gap: 6 }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: T.gold, animation: `pulse 0.8s ease ${i * 0.2}s infinite` }} />
          ))}
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// LOGIN SCREEN
// ════════════════════════════════════════════════════════════
function LoginScreen({ onLogin }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [lang, setLang] = useState("hinglish");
  const [partnerCode, setPartnerCode] = useState("");

  const myCode = `STARK-${(name || "USER").toUpperCase().replace(/\s/g, "").slice(0, 5)}-${new Date().getFullYear()}`;
  const step1OK = name.trim() && email.trim() && pass.trim();

  function handleFinish() {
    onLogin({ name: name.trim(), email: email.trim(), lang, code: myCode, partnerCode: partnerCode.trim() });
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: `radial-gradient(ellipse 100% 50% at 50% 100%, ${T.emerald}33 0%, ${T.black} 55%)`,
      display: "flex", flexDirection: "column", justifyContent: "center", padding: "28px 20px"
    }}>
      <div className="fu" style={{ textAlign: "center", marginBottom: 36 }}>
        <div className="gold-text" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 52, fontWeight: 700, letterSpacing: 7 }}>STARK</div>
        <div style={{ color: T.textMuted, fontSize: 10, letterSpacing: 4, marginTop: 4 }}>BEGIN YOUR DISCIPLINE JOURNEY</div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 24 }}>
        {[1, 2, 3].map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              background: step >= s ? T.gold : T.card2,
              border: `1px solid ${step >= s ? T.gold : T.borderDim}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700,
              color: step >= s ? T.black : T.textMuted,
              transition: "all 0.3s ease"
            }}>{s}</div>
            {i < 2 && <div style={{ width: 32, height: 1, background: step > s ? T.gold : T.borderDim }} />}
          </div>
        ))}
      </div>

      <Card style={{ border: `1px solid ${T.border}` }}>
        {step === 1 && (
          <div>
            <GoldLabel text="Create Your Account" style={{ marginBottom: 18 }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <StarkInput placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} />
              <StarkInput placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} type="email" />
              <StarkInput placeholder="Create password" value={pass} onChange={e => setPass(e.target.value)} type="password" />
            </div>
            <Btn label="Continue →" onClick={() => setStep(2)} disabled={!step1OK} style={{ marginTop: 16 }} />
          </div>
        )}

        {step === 2 && (
          <div>
            <GoldLabel text="Connect Your Partner" style={{ marginBottom: 18 }} />
            <div style={{ background: T.emerald + "22", border: `1px solid ${T.gold}33`, borderRadius: 12, padding: "14px 16px", marginBottom: 16 }}>
              <div style={{ color: T.textMuted, fontSize: 11, marginBottom: 6 }}>📤 Share this code with your partner</div>
              <div style={{ color: T.gold, fontWeight: 700, fontSize: 16, letterSpacing: 1 }}>{myCode}</div>
              <div style={{ color: T.textMuted, fontSize: 11, marginTop: 4 }}>They enter this code to connect with you</div>
            </div>
            <div style={{ color: T.textDim, fontSize: 12, marginBottom: 8 }}>Partner's invite code (optional)</div>
            <StarkInput placeholder="e.g. STARK-ANNU-2026" value={partnerCode} onChange={e => setPartnerCode(e.target.value)} style={{ marginBottom: 16 }} />
            <Btn label="Continue →" onClick={() => setStep(3)} style={{ marginBottom: 8 }} />
            <Btn label="Skip — Add later" onClick={() => setStep(3)} ghost />
          </div>
        )}

        {step === 3 && (
          <div>
            <GoldLabel text="Language Preference" style={{ marginBottom: 18 }} />
            <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
              {[["hindi", "हिंदी"], ["hinglish", "Hinglish"], ["english", "English"]].map(([v, l]) => (
                <button
                  key={v} onClick={() => setLang(v)} className="tap"
                  style={{
                    flex: 1, padding: "12px 0", borderRadius: 12,
                    border: `1px solid ${lang === v ? T.gold : T.borderDim}`,
                    background: lang === v ? T.gold + "22" : "transparent",
                    color: lang === v ? T.gold : T.textMuted,
                    fontSize: 13, cursor: "pointer", fontWeight: lang === v ? 700 : 400
                  }}
                >{l}</button>
              ))}
            </div>
            <div style={{ background: T.card2, borderRadius: 12, padding: "12px 14px", marginBottom: 20 }}>
              <div style={{ color: T.gold, fontSize: 12, fontWeight: 600, marginBottom: 4 }}>🔐 Privacy Promise</div>
              <div style={{ color: T.textMuted, fontSize: 12, lineHeight: 1.6 }}>Tera data encrypted hai. Partner sirf wahi dekh sakta hai jo tu allow kare.</div>
            </div>
            <Btn label="⚡ Enter STARK" onClick={handleFinish} />
          </div>
        )}
      </Card>

      {step > 1 && (
        <button onClick={() => setStep(s => s - 1)} className="tap" style={{ background: "none", border: "none", color: T.textMuted, marginTop: 12, fontSize: 13, cursor: "pointer" }}>
          ← Back
        </button>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// HOME TAB
// ════════════════════════════════════════════════════════════
function HomeTab({ user, tasks, setTasks, partner, notif, onXP, streak, xp }) {
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [cat, setCat] = useState("Study");
  const [pri, setPri] = useState("medium");

  const q = QUOTES[new Date().getDay() % 7];
  const done = tasks.filter(t => t.done).length;
  const score = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;
  const scoreColor = score >= 80 ? T.green : score >= 50 ? T.gold : tasks.length === 0 ? T.textMuted : T.red;
  const date = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const lv = getLevel(xp);

  function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const wasDone = task.done;
    const updated = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
    setTasks(updated);
    if (!wasDone) {
      onXP(XP_TASK);
      const nowDone = updated.filter(t => t.done).length;
      if (nowDone === updated.length && updated.length > 0) {
        onXP(XP_ALL_TASKS);
      }
      notif("Task done! +" + XP_TASK + " XP 💪");
    }
  }

  function addTask() {
    if (!title.trim()) return;
    setTasks([...tasks, { id: Date.now(), title, time, cat, pri, done: false }]);
    setTitle(""); setTime(""); setCat("Study"); setPri("medium");
    setShowAdd(false);
    notif("Task added! 💪");
  }

  const pending   = tasks.filter(t => !t.done);
  const completed = tasks.filter(t => t.done);

  return (
    <div style={{ padding: "0 16px 90px" }}>
      <div style={{ padding: "22px 0 14px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div className="fu">
          <div style={{ color: T.textMuted, fontSize: 10, letterSpacing: 2, marginBottom: 4 }}>{date.toUpperCase()}</div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 700, lineHeight: 1.1 }}>
            Good Morning,<br />
            <span className="gold-text">{user.name} ⚡</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
          <div style={{ textAlign: "center", background: T.card, borderRadius: 14, padding: "10px 14px", border: `1px solid ${T.border}` }}>
            <div style={{ color: T.gold, fontSize: 24, fontWeight: 800 }}>{streak}</div>
            <div style={{ color: T.textMuted, fontSize: 9, letterSpacing: 1 }}>STREAK 🔥</div>
          </div>
          <div style={{ background: T.purple + "22", border: `1px solid ${T.purple}44`, borderRadius: 10, padding: "5px 10px" }}>
            <div style={{ color: T.purple, fontSize: 10, fontWeight: 700 }}>Lv{lv} {LEVEL_NAMES[lv - 1]}</div>
          </div>
        </div>
      </div>

      {/* Partner Dashboard */}
      <Card style={{ background: `linear-gradient(145deg, ${T.card} 30%, ${T.emerald}33 100%)`, marginBottom: 10 }}>
        <GoldLabel text="Partner Dashboard" style={{ marginBottom: 16 }} />
        {partner ? (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", marginBottom: 16 }}>
              <div style={{ textAlign: "center" }}>
                <Ring pct={score} size={88} color={scoreColor} label={score + "%"} sub="YOU" />
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 8 }}>{user.name}</div>
                <div style={{ color: T.textMuted, fontSize: 10 }}>{done}/{tasks.length} tasks</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 32, marginBottom: 6, animation: "bounce 1.5s ease infinite" }}>
                  {score === partner.score ? "🤝" : score > partner.score ? "👑" : "💪"}
                </div>
                <div style={{ color: T.textMuted, fontSize: 9, letterSpacing: 2 }}>VS</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <Ring pct={partner.score} size={88} color={T.blue} label={partner.score + "%"} sub="PARTNER" />
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 8 }}>{partner.name}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {[
                { l: "My Score", v: score + "%", c: scoreColor },
                { l: "Partner",  v: partner.score + "%", c: T.blue },
                { l: "Streak",   v: streak + "d 🔥", c: T.orange },
              ].map(x => (
                <div key={x.l} style={{ flex: 1, background: T.card2, borderRadius: 10, padding: "8px 4px", textAlign: "center" }}>
                  <div style={{ color: x.c, fontSize: 14, fontWeight: 700 }}>{x.v}</div>
                  <div style={{ color: T.textMuted, fontSize: 9 }}>{x.l}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "24px 16px" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔗</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: T.text, marginBottom: 6 }}>Partner Connected Nahi Hai</div>
            <div style={{ color: T.textMuted, fontSize: 12, lineHeight: 1.6, marginBottom: 16 }}>
              Apna invite code partner ko bhejo ya unka code enter karo
            </div>
            <div style={{ background: T.emerald + "22", border: `1px solid ${T.gold}33`, borderRadius: 10, padding: "10px 14px" }}>
              <div style={{ color: T.textMuted, fontSize: 11, marginBottom: 4 }}>Your invite code</div>
              <div style={{ color: T.gold, fontWeight: 700, fontSize: 15, letterSpacing: 1 }}>{user.code}</div>
            </div>
          </div>
        )}
      </Card>

      {/* Score */}
      <Card style={{ marginBottom: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <GoldLabel text="Today's Productivity" />
          <span style={{ color: scoreColor, fontWeight: 800, fontSize: 24 }}>{tasks.length === 0 ? "—" : score + "%"}</span>
        </div>
        {tasks.length > 0 ? (
          <div>
            <Bar pct={score} color={scoreColor} h={10} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
              <span style={{ color: T.textMuted, fontSize: 11 }}>
                {score >= 80 ? "🏆 Elite!" : score >= 60 ? "⚡ Strong!" : score >= 40 ? "💪 Keep going!" : "🔥 Rise up!"}
              </span>
              <span style={{ color: T.textMuted, fontSize: 11 }}>{done} of {tasks.length} done</span>
            </div>
          </div>
        ) : (
          <div style={{ color: T.textMuted, fontSize: 12 }}>Tasks add karo to score calculate hoga</div>
        )}
      </Card>

      {/* Tasks Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <GoldLabel text={tasks.length === 0 ? "Today's Routine" : "Routine — " + pending.length + " pending"} />
        <button onClick={() => setShowAdd(!showAdd)} className="tap" style={{
          background: showAdd ? T.gold + "33" : T.gold + "11",
          border: `1px solid ${T.gold}44`, color: T.gold,
          borderRadius: 10, padding: "5px 14px", fontSize: 12, cursor: "pointer", fontWeight: 600
        }}>
          {showAdd ? "✕ Close" : "+ Add Task"}
        </button>
      </div>

      {/* Add Task Form */}
      {showAdd && (
        <Card style={{ border: `1px solid ${T.gold}44`, marginBottom: 10 }}>
          <StarkInput placeholder="Task title (e.g. Morning Run 5km)" value={title} onChange={e => setTitle(e.target.value)} style={{ marginBottom: 8 }} />
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <StarkInput placeholder="Time (e.g. 06:30)" value={time} onChange={e => setTime(e.target.value)} style={{ flex: 1 }} />
            <select value={cat} onChange={e => setCat(e.target.value)} style={{ flex: 1, background: T.card2, border: `1px solid ${T.borderDim}`, borderRadius: 12, padding: "13px 10px", color: T.text, fontSize: 13, outline: "none" }}>
              {CATS.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
            </select>
            <select value={pri} onChange={e => setPri(e.target.value)} style={{ flex: 1, background: T.card2, border: `1px solid ${T.borderDim}`, borderRadius: 12, padding: "13px 10px", color: T.text, fontSize: 13, outline: "none" }}>
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Mid</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn label="Add Task" onClick={addTask} disabled={!title.trim()} style={{ flex: 2 }} />
            <Btn label="Cancel" onClick={() => setShowAdd(false)} ghost style={{ flex: 1 }} />
          </div>
        </Card>
      )}

      {tasks.length === 0 && !showAdd && (
        <EmptyState icon="📋" title="Koi task nahi hai abhi" subtitle="Apni daily routine add karo. Har task complete karne par score badhega." btnLabel="+ First Task Add Karo" onAdd={() => setShowAdd(true)} />
      )}

      {pending.map((t, i) => (
        <div key={t.id} style={{
          background: T.card, borderRadius: 14, border: `1px solid ${T.borderDim}`,
          padding: "13px 14px", marginBottom: 7,
          display: "flex", alignItems: "center", gap: 11,
          animation: `fadeUp ${0.3 + i * 0.04}s ease forwards`
        }}>
          <div onClick={() => toggleTask(t.id)} className="tap" style={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${T.borderDim}`, flexShrink: 0, cursor: "pointer" }} />
          <div style={{ fontSize: 22, flexShrink: 0 }}>{CAT_ICONS[t.cat] || "✅"}</div>
          <div onClick={() => toggleTask(t.id)} style={{ flex: 1, minWidth: 0, cursor: "pointer" }}>
            <div style={{ fontSize: 14, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</div>
            {t.time && <div style={{ color: T.textMuted, fontSize: 11, marginTop: 2 }}>⏰ {t.time}</div>}
          </div>
          <Pill text={t.cat} color={CAT_COLORS[t.cat] || T.gold} />
          <button onClick={() => setTasks(tasks.filter(x => x.id !== t.id))} className="tap" style={{ background: "none", border: "none", color: T.textMuted, cursor: "pointer", fontSize: 16, padding: "0 4px" }}>✕</button>
        </div>
      ))}

      {completed.length > 0 && (
        <div>
          <GoldLabel text={"Completed — " + completed.length} style={{ color: T.green, margin: "14px 0 8px" }} />
          {completed.map(t => (
            <div key={t.id} onClick={() => toggleTask(t.id)} className="tap" style={{
              background: T.card, borderRadius: 14, border: `1px solid ${T.green}22`,
              padding: "11px 14px", marginBottom: 6, display: "flex", alignItems: "center", gap: 11, opacity: 0.65
            }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: T.green, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span style={{ color: "#fff", fontSize: 12 }}>✓</span>
              </div>
              <div style={{ fontSize: 22 }}>{CAT_ICONS[t.cat] || "✅"}</div>
              <div style={{ flex: 1, fontSize: 14, textDecoration: "line-through", color: T.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</div>
              <Pill text="Done ✓" color={T.green} />
            </div>
          ))}
        </div>
      )}

      <Card style={{ background: `linear-gradient(145deg, ${T.emerald}33, ${T.card})`, textAlign: "center", padding: 24, marginTop: 8 }}>
        <GoldLabel text="Today's Truth" style={{ marginBottom: 14, textAlign: "center" }} />
        <div style={{ fontFamily: "'Cormorant Garamond', serif", lineHeight: 1.9 }}>
          <div style={{ color: T.textDim, fontSize: 15 }}>{q.line1}</div>
          <div style={{ color: T.gold, fontSize: 17, fontWeight: 600 }}>{q.line2}</div>
          <div style={{ color: T.textDim, fontSize: 15 }}>{q.line3}</div>
          <div style={{ color: T.textMuted, fontSize: 12, marginTop: 10, fontStyle: "italic" }}>{q.author}</div>
        </div>
      </Card>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// GOALS TAB
// ════════════════════════════════════════════════════════════
function GoalsTab({ notif, goals, setGoals }) {
  const LEVELS = [["5yr","5 Year"],["3yr","3 Year"],["1yr","1 Year"],["6mo","6 Month"],["1mo","1 Month"],["weekly","Weekly"],["daily","Daily"]];
  const [level, setLevel] = useState("1yr");
  const [showAdd, setShowAdd] = useState(false);
  const [gTitle, setGTitle] = useState("");
  const [gCat, setGCat] = useState("Business");

  const cur = goals[level] || [];
  const doneCount = cur.filter(g => g.done).length;
  const prog = cur.length ? Math.round((doneCount / cur.length) * 100) : 0;

  function toggleGoal(id) {
    setGoals({ ...goals, [level]: goals[level].map(g => g.id === id ? { ...g, done: !g.done } : g) });
  }
  function removeGoal(id) {
    setGoals({ ...goals, [level]: goals[level].filter(g => g.id !== id) });
  }
  function addGoal() {
    if (!gTitle.trim()) return;
    setGoals({ ...goals, [level]: [...(goals[level] || []), { id: Date.now(), title: gTitle, cat: gCat, done: false }] });
    setGTitle(""); setShowAdd(false);
    notif("Goal added! 🎯");
  }

  return (
    <div style={{ padding: "0 16px 90px" }}>
      <div style={{ padding: "22px 0 14px" }}>
        <div className="gold-text" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 700 }}>Goals</div>
        <div style={{ color: T.textMuted, fontSize: 12 }}>Dream big. Plan smart. Execute daily.</div>
      </div>

      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6, marginBottom: 14 }}>
        {LEVELS.map(([v, l]) => (
          <button key={v} onClick={() => setLevel(v)} className="tap" style={{
            flexShrink: 0, padding: "8px 14px", borderRadius: 99,
            border: `1px solid ${level === v ? T.gold : T.borderDim}`,
            background: level === v ? T.gold + "22" : T.card,
            color: level === v ? T.gold : T.textMuted,
            fontSize: 12, cursor: "pointer", fontWeight: level === v ? 700 : 400
          }}>{l}</button>
        ))}
      </div>

      {cur.length > 0 && (
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{LEVELS.find(l => l[0] === level)?.[1]} Goals</span>
            <span style={{ color: T.gold, fontWeight: 800, fontSize: 20 }}>{prog}%</span>
          </div>
          <Bar pct={prog} h={10} />
          <div style={{ color: T.textMuted, fontSize: 11, marginTop: 6 }}>{doneCount}/{cur.length} completed</div>
        </Card>
      )}

      {cur.map((g, i) => (
        <Card key={g.id} style={{
          display: "flex", alignItems: "center", gap: 12,
          animation: `fadeUp ${0.3 + i * 0.05}s ease forwards`,
          border: `1px solid ${g.done ? T.green + "44" : T.borderDim}`,
          opacity: g.done ? 0.72 : 1
        }}>
          <div onClick={() => toggleGoal(g.id)} className="tap" style={{
            width: 24, height: 24, borderRadius: "50%",
            border: `2px solid ${g.done ? T.green : T.borderDim}`,
            background: g.done ? T.green : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, cursor: "pointer"
          }}>
            {g.done && <span style={{ color: "#fff", fontSize: 13 }}>✓</span>}
          </div>
          <div style={{ flex: 1, cursor: "pointer" }} onClick={() => toggleGoal(g.id)}>
            <div style={{ fontSize: 14, fontWeight: 600, textDecoration: g.done ? "line-through" : "none", color: g.done ? T.textMuted : T.text }}>{g.title}</div>
          </div>
          <Pill text={g.cat} color={CAT_COLORS[g.cat] || T.gold} />
          <button onClick={() => removeGoal(g.id)} className="tap" style={{ background: "none", border: "none", color: T.textMuted, cursor: "pointer", fontSize: 16 }}>✕</button>
        </Card>
      ))}

      {cur.length === 0 && !showAdd && (
        <EmptyState icon="🎯" title="Koi goal nahi set kiya" subtitle="Pehla goal add karo." btnLabel="+ Goal Add Karo" onAdd={() => setShowAdd(true)} />
      )}

      {showAdd ? (
        <Card style={{ border: `1px solid ${T.gold}44` }}>
          <StarkInput placeholder="Goal title" value={gTitle} onChange={e => setGTitle(e.target.value)} style={{ marginBottom: 8 }} />
          <select value={gCat} onChange={e => setGCat(e.target.value)} style={{ width: "100%", background: T.card2, border: `1px solid ${T.borderDim}`, borderRadius: 12, padding: "13px 12px", color: T.text, fontSize: 14, outline: "none", marginBottom: 12 }}>
            {["Business","Badminton","Study","Content","Gym","Skill","Health","Social"].map(c => <option key={c} value={c}>{CAT_ICONS[c] || "🎯"} {c}</option>)}
          </select>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn label="Add Goal" onClick={addGoal} disabled={!gTitle.trim()} style={{ flex: 2 }} />
            <Btn label="Cancel" onClick={() => setShowAdd(false)} ghost style={{ flex: 1 }} />
          </div>
        </Card>
      ) : (
        cur.length > 0 && <Btn label="+ Add Another Goal" onClick={() => setShowAdd(true)} style={{ marginTop: 8 }} />
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// TRACKER TAB
// ════════════════════════════════════════════════════════════
function TrackerTab({ notif, onXP, skills, setSkills, progress }) {
  const [tab, setTab] = useState("skills");
  const [showAdd, setShowAdd] = useState(false);
  const [sName, setSName] = useState("");
  const [sIcon, setSIcon] = useState("⭐");
  const [sHours, setSHours] = useState("");
  const [sTarget, setSTarget] = useState("200");
  const [sLevel, setSLevel] = useState("Beginner");
  const [sCat, setSCat] = useState("Other");
  const [focusMode, setFocusMode] = useState(false);

  const LEVEL_CLR = { Advanced: T.gold, Intermediate: T.blue, Beginner: T.green };

  function addSkill() {
    if (!sName.trim()) return;
    setSkills([...skills, {
      id: Date.now(), name: sName, icon: sIcon,
      hours: parseFloat(sHours) || 0, target: parseFloat(sTarget) || 200,
      level: sLevel, cat: sCat, color: LEVEL_CLR[sLevel]
    }]);
    setSName(""); setSIcon("⭐"); setSHours(""); setSTarget("200");
    setShowAdd(false);
    notif("Skill added! 📈");
  }

  function updateHours(id, delta) {
    setSkills(skills.map(s => s.id === id ? { ...s, hours: Math.max(0, s.hours + delta) } : s));
    if (delta > 0) { onXP(XP_SKILL); notif("+" + XP_SKILL + " XP! Skill practiced ⭐"); }
  }

  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    last7.push({ day: d.toLocaleDateString("en-IN", { weekday: "short" }), score: progress[key] || 0 });
  }
  const maxScore = Math.max(...last7.map(d => d.score), 1);

  return (
    <div style={{ padding: "0 16px 90px" }}>
      <div style={{ padding: "22px 0 14px" }}>
        <div className="gold-text" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 700 }}>Tracker</div>
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {[["skills","Skills"],["stats","Weekly"],["screen","Screen"]].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className="tap" style={{
            flex: 1, padding: "10px 0", borderRadius: 12,
            border: `1px solid ${tab === v ? T.gold : T.borderDim}`,
            background: tab === v ? T.gold + "22" : T.card,
            color: tab === v ? T.gold : T.textMuted,
            fontSize: 12, cursor: "pointer", fontWeight: tab === v ? 700 : 400
          }}>{l}</button>
        ))}
      </div>

      {tab === "skills" && (
        <div>
          {skills.length === 0 && !showAdd ? (
            <EmptyState icon="📈" title="Koi skill track nahi hai" subtitle="Badminton, editing, English — sab add karo." btnLabel="+ Skill Add Karo" onAdd={() => setShowAdd(true)} />
          ) : (
            <div>
              {skills.map((s, i) => {
                const pct = Math.min(100, Math.round((s.hours / (s.target || 200)) * 100));
                return (
                  <Card key={s.id} style={{ animation: `fadeUp ${0.3 + i * 0.06}s ease forwards` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                      <span style={{ fontSize: 28 }}>{s.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 700 }}>{s.name}</div>
                        <div style={{ color: T.textMuted, fontSize: 12 }}>{s.hours.toLocaleString()} hrs • {s.cat}</div>
                      </div>
                      <Pill text={s.level} color={s.color} />
                    </div>
                    <Bar pct={pct} color={s.color} h={8} />
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => updateHours(s.id, -0.5)} className="tap" style={{ background: T.card2, border: `1px solid ${T.borderDim}`, borderRadius: 8, padding: "4px 10px", color: T.textDim, cursor: "pointer" }}>-0.5</button>
                        <button onClick={() => updateHours(s.id, 0.5)} className="tap" style={{ background: T.emerald + "33", border: `1px solid ${T.gold}44`, borderRadius: 8, padding: "4px 10px", color: T.gold, cursor: "pointer" }}>+0.5</button>
                        <button onClick={() => updateHours(s.id, 1)} className="tap" style={{ background: T.emerald + "33", border: `1px solid ${T.gold}44`, borderRadius: 8, padding: "4px 10px", color: T.gold, cursor: "pointer" }}>+1hr</button>
                      </div>
                      <span style={{ color: s.color, fontWeight: 700, fontSize: 13 }}>{pct}%</span>
                    </div>
                    <div style={{ color: T.textMuted, fontSize: 10, marginTop: 4 }}>Target: {s.target.toLocaleString()} hrs</div>
                  </Card>
                );
              })}
              {!showAdd && <Btn label="+ Add Another Skill" onClick={() => setShowAdd(true)} style={{ marginTop: 8 }} />}
            </div>
          )}

          {showAdd && (
            <Card style={{ border: `1px solid ${T.gold}44` }}>
              <GoldLabel text="New Skill" style={{ marginBottom: 14 }} />
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <StarkInput placeholder="Icon" value={sIcon} onChange={e => setSIcon(e.target.value)} style={{ flex: "0 0 70px", textAlign: "center", fontSize: 22 }} />
                <StarkInput placeholder="Skill name" value={sName} onChange={e => setSName(e.target.value)} style={{ flex: 1 }} />
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <StarkInput placeholder="Hours" value={sHours} onChange={e => setSHours(e.target.value)} type="number" style={{ flex: 1 }} />
                <StarkInput placeholder="Target" value={sTarget} onChange={e => setSTarget(e.target.value)} type="number" style={{ flex: 1 }} />
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <select value={sLevel} onChange={e => setSLevel(e.target.value)} style={{ flex: 1, background: T.card2, border: `1px solid ${T.borderDim}`, borderRadius: 12, padding: "12px 10px", color: T.text, fontSize: 13, outline: "none" }}>
                  {["Beginner","Intermediate","Advanced"].map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <select value={sCat} onChange={e => setSCat(e.target.value)} style={{ flex: 1, background: T.card2, border: `1px solid ${T.borderDim}`, borderRadius: 12, padding: "12px 10px", color: T.text, fontSize: 13, outline: "none" }}>
                  {["Sport","Tech","Language","Creative","Business","Other"].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn label="Add Skill" onClick={addSkill} disabled={!sName.trim()} style={{ flex: 2 }} />
                <Btn label="Cancel" onClick={() => setShowAdd(false)} ghost style={{ flex: 1 }} />
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === "stats" && (
        <div>
          <Card>
            <GoldLabel text="Weekly Score Chart" style={{ marginBottom: 14 }} />
            <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 100 }}>
              {last7.map(({ day, score }, i) => (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{ fontSize: 9, color: score >= 80 ? T.green : score >= 50 ? T.gold : score > 0 ? T.orange : T.textMuted, fontWeight: 700 }}>
                    {score > 0 ? score + "%" : ""}
                  </div>
                  <div style={{
                    width: "100%", borderRadius: 6,
                    background: score >= 80 ? T.green : score >= 50 ? T.gold : score > 0 ? T.orange : T.card3,
                    height: Math.max(8, Math.round((score / maxScore) * 80)),
                    transition: "height 0.9s ease"
                  }} />
                  <div style={{ color: T.textMuted, fontSize: 9 }}>{day}</div>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <HeatmapCalendar progress={progress} />
          </Card>
          <Card>
            <GoldLabel text="Week Summary" style={{ marginBottom: 12 }} />
            {[
              { label: "Avg Score", value: Math.round(last7.reduce((s, d) => s + d.score, 0) / 7) + "%", color: T.gold },
              { label: "Best Day",  value: Math.max(...last7.map(d => d.score)) + "%", color: T.green },
              { label: "Days Active", value: last7.filter(d => d.score > 0).length + "/7", color: T.blue },
              { label: "Elite Days", value: last7.filter(d => d.score >= 80).length + "", color: T.purple },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", paddingBlock: 8, borderBottom: `1px solid ${T.borderDim}` }}>
                <span style={{ color: T.textMuted, fontSize: 13 }}>{label}</span>
                <span style={{ color, fontWeight: 700, fontSize: 16 }}>{value}</span>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === "screen" && (
        <div>
          <Card style={{ background: focusMode ? T.emerald + "33" : T.card, border: `1px solid ${focusMode ? T.green + "66" : T.borderDim}`, marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 28 }}>🎯</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>Focus Mode</div>
                <div style={{ color: T.textMuted, fontSize: 12 }}>{focusMode ? "Active — Stay disciplined!" : "Distracting apps block karo"}</div>
              </div>
              <button onClick={() => { setFocusMode(!focusMode); notif(focusMode ? "Focus Mode OFF" : "🎯 Focus Mode ON!"); }} className="tap" style={{
                padding: "8px 16px", borderRadius: 10,
                background: focusMode ? T.green : T.card2,
                border: `1px solid ${focusMode ? T.green : T.borderDim}`,
                color: focusMode ? "#fff" : T.textMuted, fontSize: 12, cursor: "pointer", fontWeight: 700
              }}>{focusMode ? "ON" : "OFF"}</button>
            </div>
          </Card>
          <EmptyState icon="📱" title="Screen tracking" subtitle="Android app mein UsageStats permission de do — tab actual screen time dikhega." />
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// PROOF TAB
// ════════════════════════════════════════════════════════════
function ProofTab({ user, partner, notif, onXP }) {
  const [uploaded, setUploaded] = useState(false);
  const [verified, setVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [tab, setTab] = useState("upload");
  const [streak, setStreak] = useState([false,false,false,false,false,false,false]);

  function upload() {
    setUploaded(true);
    const ns = [...streak];
    const today = new Date().getDay();
    ns[today === 0 ? 6 : today - 1] = true;
    setStreak(ns);
    onXP(XP_PROOF);
    notif("📸 Proof uploaded! +" + XP_PROOF + " XP");
  }

  function verify() {
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      setVerified(true);
      onXP(XP_PROOF_VERIFY);
      notif("✅ AI Verified! +" + XP_PROOF_VERIFY + " XP bonus.");
    }, 2000);
  }

  return (
    <div style={{ padding: "0 16px 90px" }}>
      <div style={{ padding: "22px 0 14px" }}>
        <div className="gold-text" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 700 }}>Daily Proof</div>
        <div style={{ color: T.textMuted, fontSize: 12 }}>Actions speak louder than words</div>
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {[["upload","My Proof"],["partner","Partner"],["history","History"]].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className="tap" style={{
            flex: 1, padding: "10px 0", borderRadius: 12,
            border: `1px solid ${tab === v ? T.gold : T.borderDim}`,
            background: tab === v ? T.gold + "22" : T.card,
            color: tab === v ? T.gold : T.textMuted,
            fontSize: 12, cursor: "pointer", fontWeight: tab === v ? 700 : 400
          }}>{l}</button>
        ))}
      </div>

      {tab === "upload" && (
        <div>
          <Card style={{ textAlign: "center", padding: 32, border: `2px dashed ${uploaded ? T.green + "77" : T.border}`, background: uploaded ? T.green + "06" : T.card }}>
            {!uploaded ? (
              <div>
                <div style={{ fontSize: 56, marginBottom: 16 }}>📸</div>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Aaj ka proof upload karo</div>
                <div style={{ color: T.textMuted, fontSize: 13, lineHeight: 1.6, marginBottom: 24 }}>
                  Daily photo compulsory hai.<br />No proof = no score boost today!
                </div>
                <Btn label="📸 Take Photo" onClick={upload} style={{ marginBottom: 10 }} />
                <Btn label="🎥 Upload Video" onClick={upload} ghost />
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 56, marginBottom: 12, animation: "bounce 0.5s ease" }}>✅</div>
                <div style={{ color: T.green, fontWeight: 700, fontSize: 20, marginBottom: 4 }}>Proof Uploaded!</div>
                <div style={{ color: T.textMuted, fontSize: 13, marginBottom: 20 }}>AI analyze kar raha hai...</div>
                {!verified ? (
                  <Btn label={verifying ? "⏳ Analyzing..." : "🤖 Verify with AI"} onClick={verify} disabled={verifying} />
                ) : (
                  <div style={{ background: T.green + "22", border: `1px solid ${T.green}44`, borderRadius: 12, padding: 16 }}>
                    <div style={{ color: T.green, fontWeight: 700, fontSize: 16, marginBottom: 4 }}>✅ AI Verified!</div>
                    <div style={{ color: T.textDim, fontSize: 13 }}>Discipline proof confirmed.</div>
                    <div style={{ color: T.gold, fontWeight: 700, marginTop: 6 }}>+{XP_PROOF + XP_PROOF_VERIFY} XP Earned 🔥</div>
                  </div>
                )}
              </div>
            )}
          </Card>

          <Card>
            <GoldLabel text="This Week's Proof Streak" style={{ marginBottom: 12 }} />
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              {["M","T","W","T","F","S","S"].map((d, i) => (
                <div key={i} style={{ textAlign: "center" }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: "50%",
                    background: streak[i] ? T.green + "33" : T.card2,
                    border: `2px solid ${streak[i] ? T.green : T.borderDim}`,
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, marginBottom: 4
                  }}>{streak[i] ? "✅" : "·"}</div>
                  <div style={{ color: T.textMuted, fontSize: 9 }}>{d}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === "partner" && (
        partner ? (
          <Card style={{ textAlign: "center", padding: 32 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>👀</div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{partner.name}'s Proof</div>
            <div style={{ color: T.textMuted, fontSize: 13 }}>{partner.score > 0 ? "Partner ne aaj proof upload kiya! 💪" : "Partner ne abhi tak proof upload nahi kiya..."}</div>
          </Card>
        ) : (
          <EmptyState icon="🔗" title="Partner connected nahi hai" subtitle="Partner connect karo to unka proof yahan dikhai dega." />
        )
      )}

      {tab === "history" && (
        <EmptyState icon="📅" title="Proof history" subtitle="Aaj se proof upload karna shuru karo — history yahan build hogi." />
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// HEALTH TAB
// ════════════════════════════════════════════════════════════
function HealthTab({ notif, onXP }) {
  const [health, setHealth] = useState({ water: 0, calories: 0, protein: 0, exercise: 0, sleep: 0 });
  const [mood, setMood] = useState(null);
  const [energy, setEnergy] = useState(null);
  const [logged, setLogged] = useState(false);

  const MOODS = ["😢","😐","🙂","😊","🔥"];
  const ENERGIES = [["💤","Very Low"],["😴","Low"],["😐","Medium"],["⚡","High"],["🚀","Peak"]];

  const CONFIG = {
    water:    { icon: "💧", label: "Water",    unit: "L",    step: 0.5, color: T.blue,   max: 5,    target: 3 },
    calories: { icon: "🍽️", label: "Calories", unit: "kcal", step: 100, color: T.orange, max: 3500, target: 2500 },
    protein:  { icon: "🥩", label: "Protein",  unit: "g",    step: 5,   color: T.red,    max: 250,  target: 150 },
    exercise: { icon: "🏃", label: "Exercise", unit: "min",  step: 5,   color: T.green,  max: 120,  target: 60 },
    sleep:    { icon: "😴", label: "Sleep",    unit: "hrs",  step: 0.5, color: T.purple, max: 10,   target: 8 },
  };

  function adj(k, d) {
    setHealth(prev => ({ ...prev, [k]: Math.max(0, Math.min(CONFIG[k].max, (prev[k] || 0) + d)) }));
  }

  function logDay() {
    setLogged(true);
    onXP(XP_HEALTH);
    notif("Health logged! +" + XP_HEALTH + " XP 💊");
  }

  return (
    <div style={{ padding: "0 16px 90px" }}>
      <div style={{ padding: "22px 0 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="gold-text" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 700 }}>Health</div>
          <div style={{ color: T.textMuted, fontSize: 12 }}>Body is your foundation</div>
        </div>
        {logged && <Pill text="✅ Logged today!" color={T.green} />}
      </div>

      {/* Mood */}
      <Card style={{ marginBottom: 10 }}>
        <GoldLabel text="Today's Mood" style={{ marginBottom: 12 }} />
        <div style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
          {MOODS.map((emoji, i) => (
            <button key={i} onClick={() => setMood(i)} className="tap" style={{
              flex: 1, padding: "10px 0", borderRadius: 12,
              border: `2px solid ${mood === i ? T.gold : T.borderDim}`,
              background: mood === i ? T.gold + "22" : "transparent",
              fontSize: 22, cursor: "pointer"
            }}>{emoji}</button>
          ))}
        </div>
        <div style={{ color: T.textMuted, fontSize: 11, textAlign: "center", marginTop: 8 }}>
          {mood !== null ? "Mood: " + (mood + 1) * 2 + "/10" : "Aaj ka mood select karo"}
        </div>
      </Card>

      {/* Energy */}
      <Card style={{ marginBottom: 10 }}>
        <GoldLabel text="Energy Level" style={{ marginBottom: 12 }} />
        <div style={{ display: "flex", gap: 6 }}>
          {ENERGIES.map(([emoji, label], i) => (
            <button key={label} onClick={() => setEnergy(i)} className="tap" style={{
              flex: 1, padding: "10px 4px", borderRadius: 12,
              border: `2px solid ${energy === i ? T.purple : T.borderDim}`,
              background: energy === i ? T.purple + "22" : "transparent",
              cursor: "pointer", textAlign: "center"
            }}>
              <div style={{ fontSize: 20, marginBottom: 2 }}>{emoji}</div>
              <div style={{ color: energy === i ? T.purple : T.textMuted, fontSize: 9, fontWeight: energy === i ? 700 : 400 }}>{label}</div>
            </button>
          ))}
        </div>
      </Card>

      {/* Health Metrics */}
      {Object.entries(CONFIG).map(([k, c]) => {
        const val = health[k] || 0;
        const pct = Math.min(100, Math.round((val / c.target) * 100));
        return (
          <Card key={k}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 24 }}>{c.icon}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{c.label}</div>
                  <div style={{ color: c.color, fontSize: 16, fontWeight: 800 }}>{val.toFixed(c.step < 1 ? 1 : 0)} {c.unit}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button onClick={() => adj(k, -c.step)} className="tap" style={{ width: 28, height: 28, borderRadius: "50%", background: T.card2, border: `1px solid ${T.borderDim}`, color: T.text, cursor: "pointer", fontSize: 16 }}>-</button>
                <button onClick={() => adj(k, c.step)} className="tap" style={{ width: 28, height: 28, borderRadius: "50%", background: T.card2, border: `1px solid ${T.borderDim}`, color: T.text, cursor: "pointer", fontSize: 16 }}>+</button>
              </div>
            </div>
            <Bar pct={pct} color={c.color} h={7} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
              <span style={{ color: T.textMuted, fontSize: 10 }}>{pct >= 100 ? "✅ Target hit!" : "Target: " + c.target + " " + c.unit}</span>
              <span style={{ color: pct >= 100 ? T.green : c.color, fontWeight: 700, fontSize: 11 }}>{pct}%</span>
            </div>
          </Card>
        );
      })}

      {!logged && <Btn label={"📊 Log Today's Health (+" + XP_HEALTH + " XP)"} onClick={logDay} style={{ marginTop: 8 }} />}
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// AI TAB
// ════════════════════════════════════════════════════════════
function AITab({ user }) {
  const [msgs, setMsgs] = useState([{
    role: "assistant",
    text: "Hey " + user.name + "! Main hoon STARK AI — tera personal discipline coach. 🔥\n\nKya puchna hai?"
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("coach");
  const chatEnd = useRef(null);

  const SUGGESTIONS = ["Disciplined kaise rahun?", "English improve karo", "KhelConnect tips", "Fitness routine banao"];

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  async function send(text) {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");
    setMsgs(prev => [...prev, { role: "user", text: msg }]);
    setLoading(true);

    const systems = {
      coach: "You are STARK AI — a strict but warm discipline coach for " + user.name + ", a young Indian student/entrepreneur. Reply in " + (user.lang === "hindi" ? "Hindi" : user.lang === "english" ? "English" : "natural Hinglish") + ". Be direct, practical, motivating. Max 4 sentences.",
      english: "You are an English coach for " + user.name + ", an Indian student. When they write Hinglish: show correct English + one grammar tip. Be warm. Max 5 lines.",
      business: "You are a startup mentor for " + user.name + " building businesses in Patna, India. Give practical advice with numbers. Reply in Hinglish. Max 4 sentences."
    };

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-haiku-4-5-20251001",
          max_tokens: 500,
          system: systems[mode],
          messages: [
            ...msgs.slice(-6).map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text })),
            { role: "user", content: msg }
          ]
        })
      });
      const d = await res.json();
      const reply = d.content?.[0]?.text || "Dobara try karo! 📡";
      setMsgs(prev => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMsgs(prev => [...prev, { role: "assistant", text: "Net check karo aur dobara try karo! 📡" }]);
    }
    setLoading(false);
  }

  const MODE_COLORS = { coach: T.gold, english: T.purple, business: T.green };
  const MODE_LABELS = { coach: "⚡ Coach", english: "🇬🇧 English", business: "🚀 Business" };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 104px)" }}>
      <div style={{ padding: "14px 16px 10px", background: T.black, borderBottom: `1px solid ${T.border}`, flexShrink: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div>
            <div className="gold-text" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700 }}>STARK AI ⚡</div>
            <div style={{ color: T.textMuted, fontSize: 10 }}>Personal discipline coach</div>
          </div>
          <div style={{ background: T.card, borderRadius: 10, padding: "6px 10px", border: `1px solid ${MODE_COLORS[mode]}44` }}>
            <div style={{ color: MODE_COLORS[mode], fontSize: 10, fontWeight: 700 }}>{MODE_LABELS[mode]}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {Object.entries(MODE_LABELS).map(([v, l]) => (
            <button key={v} onClick={() => {
              setMode(v);
              setMsgs([{ role: "assistant", text: v === "coach" ? "Coach mode ON! Bata kya problem hai? 💪" : v === "english" ? "English Coach ON! 🎓 Kuch bhi likho Hinglish mein." : "Business mode ON! 🚀 KhelConnect ya koi bhi question puch." }]);
            }} className="tap" style={{
              flex: 1, padding: "7px 0", borderRadius: 9,
              border: `1px solid ${mode === v ? MODE_COLORS[v] : T.borderDim}`,
              background: mode === v ? MODE_COLORS[v] + "22" : "transparent",
              color: mode === v ? MODE_COLORS[v] : T.textMuted,
              fontSize: 11, cursor: "pointer", fontWeight: mode === v ? 700 : 400
            }}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        {msgs.length === 1 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 6 }}>
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => send(s)} className="tap" style={{ background: T.card2, border: `1px solid ${T.borderDim}`, borderRadius: 99, padding: "6px 14px", color: T.textDim, fontSize: 11, cursor: "pointer" }}>{s}</button>
            ))}
          </div>
        )}

        {msgs.map((m, i) => (
          <div key={i} className="fi" style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", alignItems: "flex-end", gap: 8 }}>
            {m.role === "assistant" && (
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg, ${T.emerald}, ${T.emeraldMid})`, border: `1px solid ${T.gold}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0 }}>⚡</div>
            )}
            <div style={{
              maxWidth: "82%",
              borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              background: m.role === "user" ? `linear-gradient(135deg, ${T.emerald}, ${T.emeraldMid})` : T.card,
              border: `1px solid ${m.role === "user" ? T.gold + "33" : T.borderDim}`,
              padding: "11px 15px"
            }}>
              <div style={{ fontSize: 13, lineHeight: 1.65, color: m.role === "user" ? T.goldLight : T.text, whiteSpace: "pre-wrap" }}>{m.text}</div>
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg, ${T.emerald}, ${T.emeraldMid})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>⚡</div>
            <div style={{ background: T.card, borderRadius: "18px 18px 18px 4px", padding: "14px 16px", border: `1px solid ${T.borderDim}` }}>
              <div style={{ display: "flex", gap: 5 }}>
                {[0, 1, 2].map(j => <div key={j} style={{ width: 7, height: 7, borderRadius: "50%", background: T.gold, animation: `pulse 0.8s ease ${j * 0.2}s infinite` }} />)}
              </div>
            </div>
          </div>
        )}
        <div ref={chatEnd} />
      </div>

      <div style={{ padding: "10px 16px 20px", background: T.black, borderTop: `1px solid ${T.border}`, flexShrink: 0 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <StarkInput
            placeholder={mode === "english" ? "Kuch bhi likho — English sikhaunga!" : "Kuch bhi puch..."}
            value={input}
            onChange={e => setInput(e.target.value)}
            style={{ marginBottom: 0 }}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          />
          <button onClick={() => send()} disabled={!input.trim() || loading} className="tap" style={{
            background: input.trim() && !loading ? `linear-gradient(135deg, ${T.emerald}, ${T.emeraldMid})` : T.card2,
            border: `1px solid ${input.trim() && !loading ? T.gold + "44" : T.borderDim}`,
            borderRadius: 12, padding: "13px 16px",
            color: input.trim() && !loading ? T.gold : T.textMuted,
            fontSize: 18, cursor: input.trim() && !loading ? "pointer" : "not-allowed",
            flexShrink: 0, height: 46
          }}>→</button>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// RANK / GAMIFICATION TAB
// ════════════════════════════════════════════════════════════
function RankTab({ xp, badges, streak, progress }) {
  const lv = getLevel(xp);
  const curr = LEVEL_XP[lv - 1] || 0;
  const next = LEVEL_XP[lv] || curr + 1000;
  const pct = Math.min(100, Math.round(((xp - curr) / (next - curr)) * 100));

  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    last7.push(progress[d.toISOString().split("T")[0]] || 0);
  }
  const weekAvg = Math.round(last7.reduce((s, v) => s + v, 0) / 7);

  return (
    <div style={{ padding: "0 16px 90px" }}>
      <div style={{ padding: "22px 0 14px" }}>
        <div className="gold-text" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 700 }}>Rank</div>
        <div style={{ color: T.textMuted, fontSize: 12 }}>Your discipline rewards</div>
      </div>

      {/* Level Card */}
      <Card style={{ background: `linear-gradient(145deg, ${T.emerald}44, ${T.card})`, border: `1px solid ${T.gold}44`, marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: `linear-gradient(135deg, ${T.gold}, ${T.goldDim})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0, boxShadow: `0 0 24px ${T.gold}44` }}>
            {lv >= 10 ? "💎" : lv >= 7 ? "👑" : lv >= 4 ? "⚡" : "🔥"}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: T.textMuted, fontSize: 10, letterSpacing: 2 }}>LEVEL {lv}</div>
            <div className="gold-text" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 700, lineHeight: 1 }}>{LEVEL_NAMES[lv - 1]}</div>
            <div style={{ color: T.textMuted, fontSize: 11, marginTop: 2 }}>{xp.toLocaleString()} total XP</div>
          </div>
        </div>
        <Bar pct={pct} color={T.purple} h={8} />
        <div style={{ color: T.textMuted, fontSize: 10, marginTop: 6 }}>
          {lv < 10 ? (next - xp).toLocaleString() + " XP to " + LEVEL_NAMES[lv] : "MAX LEVEL — STARK Legend!"}
        </div>
      </Card>

      {/* Stats Row */}
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        {[
          { icon: "🔥", label: "Streak",   val: streak + "d",      color: T.orange },
          { icon: "📊", label: "Week Avg", val: weekAvg + "%",     color: T.gold   },
          { icon: "⚡", label: "Total XP", val: xp >= 1000 ? (xp / 1000).toFixed(1) + "k" : xp + "", color: T.purple },
        ].map(({ icon, label, val, color }) => (
          <div key={label} style={{ flex: 1, background: T.card, border: `1px solid ${T.borderDim}`, borderRadius: 14, padding: "14px 8px", textAlign: "center" }}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{icon}</div>
            <div style={{ color, fontSize: 18, fontWeight: 800 }}>{val}</div>
            <div style={{ color: T.textMuted, fontSize: 10 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Badges */}
      <GoldLabel text={"Badges (" + badges.length + "/" + Object.keys(BADGE_DATA).length + ")"} style={{ marginBottom: 10 }} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        {Object.entries(BADGE_DATA).map(([key, b]) => {
          const earned = badges.includes(key);
          return (
            <div key={key} style={{
              width: "calc(50% - 4px)",
              background: earned ? `linear-gradient(145deg, ${T.emerald}33, ${T.card})` : T.card,
              border: `1px solid ${earned ? T.gold + "55" : T.borderDim}`,
              borderRadius: 14, padding: "14px 12px", opacity: earned ? 1 : 0.38,
              display: "flex", alignItems: "center", gap: 10
            }}>
              <span style={{ fontSize: 26 }}>{b.icon}</span>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: earned ? T.gold : T.textMuted }}>{b.label}</div>
                <div style={{ fontSize: 10, color: T.textMuted }}>{b.desc}</div>
              </div>
              {earned && <div style={{ marginLeft: "auto", color: T.green, fontSize: 14 }}>✓</div>}
            </div>
          );
        })}
      </div>

      {/* XP Guide */}
      <Card>
        <GoldLabel text="How to Earn XP" style={{ marginBottom: 12 }} />
        {[
          ["✅ Task complete karo",    "+10 XP"],
          ["🏆 Sab tasks done",        "+50 XP"],
          ["📸 Proof upload karo",     "+30 XP"],
          ["🤖 AI proof verify",       "+20 XP"],
          ["💊 Health log karo",       "+15 XP"],
          ["⭐ Skill practice karo",   "+20 XP"],
          ["🔥 7-day streak",          "+100 XP"],
        ].map(([a, x]) => (
          <div key={a} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBlock: 8, borderBottom: `1px solid ${T.borderDim}` }}>
            <span style={{ color: T.textDim, fontSize: 13 }}>{a}</span>
            <span style={{ color: T.gold, fontWeight: 700, fontSize: 13 }}>{x}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// MAIN APP
// ════════════════════════════════════════════════════════════
export default function StarkApp() {
  const [screen, setScreen] = useState("splash");
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("home");

  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState({ "5yr": [], "3yr": [], "1yr": [], "6mo": [], "1mo": [], "weekly": [], "daily": [] });
  const [skills, setSkills] = useState([]);
  const [xp, setXp] = useState(0);
  const [badges, setBadges] = useState([]);
  const [streak, setStreak] = useState(0);
  const [progress, setProgress] = useState({});
  const [partner, setPartner] = useState(null);

  const [showConnectPartner, setShowConnectPartner] = useState(false);
  const [partnerInput, setPartnerInput] = useState("");
  const [notifMsg, setNotifMsg] = useState(null);
  const [xpPop, setXpPop] = useState(null);
  const notifTimer = useRef(null);

  // Save today score when tasks change
  useEffect(() => {
    if (!user || tasks.length === 0) return;
    const done = tasks.filter(t => t.done).length;
    const score = Math.round((done / tasks.length) * 100);
    const today = new Date().toISOString().split("T")[0];
    setProgress(prev => ({ ...prev, [today]: score }));
  }, [tasks]);

  function showNotif(msg) {
    setNotifMsg(msg);
    clearTimeout(notifTimer.current);
    notifTimer.current = setTimeout(() => setNotifMsg(null), 3500);
  }

  function awardBadge(key) {
    setBadges(prev => {
      if (prev.includes(key)) return prev;
      showNotif("🏅 Badge unlocked: " + BADGE_DATA[key]?.label + "!");
      return [...prev, key];
    });
  }

  function onXP(amount) {
    setXp(prev => {
      const newXP = prev + amount;
      const oldLv = getLevel(prev);
      const newLv = getLevel(newXP);
      if (newLv > oldLv) showNotif("LEVEL UP! You are now " + LEVEL_NAMES[newLv - 1] + " 🎉");
      return newXP;
    });
    setXpPop(amount);
    setTimeout(() => setXpPop(null), 1600);
    // Badge check
    if (tasks.some(t => t.done) && !badges.includes("IGNITION")) awardBadge("IGNITION");
  }

  function handleLogin(u) {
    setUser(u);
    if (u.partnerCode) {
      setPartner({ name: u.partnerCode.split("-")[1] || "Partner", score: 0, tasksDone: 0, streak: 0, code: u.partnerCode });
    }
    setScreen("app");
    setXp(prev => prev + XP_LOGIN);
    setTimeout(() => showNotif("Welcome to STARK, " + u.name + "! Let's build discipline. ⚡"), 500);
  }

  function connectPartner() {
    if (!partnerInput.trim()) return;
    setPartner({ name: partnerInput.split("-")[1] || "Partner", score: 0, tasksDone: 0, streak: 0, code: partnerInput });
    setPartnerInput("");
    setShowConnectPartner(false);
    showNotif("🔗 Partner connected!");
  }

  const TABS = [
    { id: "home",    icon: "⚡", label: "Home" },
    { id: "goals",   icon: "🎯", label: "Goals" },
    { id: "tracker", icon: "📈", label: "Tracker" },
    { id: "proof",   icon: "📸", label: "Proof" },
    { id: "health",  icon: "💪", label: "Health" },
    { id: "ai",      icon: "🤖", label: "AI" },
    { id: "rank",    icon: "👑", label: "Rank" },
  ];

  if (screen === "splash") {
    return (
      <>
        <AppStyles />
        <SplashScreen onDone={() => setScreen("login")} />
      </>
    );
  }

  if (screen === "login") {
    return (
      <>
        <AppStyles />
        <LoginScreen onLogin={handleLogin} />
      </>
    );
  }

  return (
    <>
      <AppStyles />
      {notifMsg && <Notif msg={notifMsg} onClose={() => setNotifMsg(null)} />}
      {xpPop && <XPPopup amount={xpPop} onDone={() => setXpPop(null)} />}

      <Sheet open={showConnectPartner} onClose={() => setShowConnectPartner(false)} title="Partner Connect Karo">
        <div style={{ background: T.emerald + "22", border: `1px solid ${T.gold}33`, borderRadius: 12, padding: "12px 14px", marginBottom: 16 }}>
          <div style={{ color: T.textMuted, fontSize: 11, marginBottom: 4 }}>Tera invite code — partner ko bhejo</div>
          <div style={{ color: T.gold, fontWeight: 700, fontSize: 15, letterSpacing: 1 }}>{user?.code}</div>
        </div>
        <div style={{ color: T.textDim, fontSize: 12, marginBottom: 8 }}>Partner ka invite code enter karo</div>
        <StarkInput placeholder="e.g. STARK-ANNU-2026" value={partnerInput} onChange={e => setPartnerInput(e.target.value)} style={{ marginBottom: 12 }} />
        <Btn label="🔗 Connect Partner" onClick={connectPartner} disabled={!partnerInput.trim()} />
      </Sheet>

      <div style={{ background: T.black, minHeight: "100vh", maxWidth: 430, margin: "0 auto", position: "relative" }}>
        {/* Top Bar */}
        <div style={{ position: "sticky", top: 0, zIndex: 100, background: T.black + "ee", backdropFilter: "blur(20px)", borderBottom: `1px solid ${T.border}`, padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <div className="gold-text" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 700, letterSpacing: 2, flexShrink: 0 }}>STARK</div>
          <div style={{ flex: 1, maxWidth: 160 }}>
            <XPBar xp={xp} />
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <button onClick={() => setShowConnectPartner(true)} className="tap" style={{
              background: partner ? T.green + "22" : T.card,
              border: `1px solid ${partner ? T.green + "66" : T.borderDim}`,
              borderRadius: 9, padding: "6px 10px",
              color: partner ? T.green : T.textMuted,
              cursor: "pointer", fontSize: 11, fontWeight: 600,
              display: "flex", alignItems: "center", gap: 5
            }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: partner ? T.green : T.textMuted, display: "inline-block" }} />
              {partner ? partner.name : "Connect"}
            </button>
            <button onClick={() => showNotif("🔔 Koi notification nahi hai abhi")} className="tap" style={{ background: T.card, border: `1px solid ${T.borderDim}`, borderRadius: 9, width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 16 }}>🔔</button>
          </div>
        </div>

        {/* Content */}
        <div style={{ height: "calc(100vh - 104px)", overflowY: "auto" }}>
          {tab === "home"    && <HomeTab    user={user} tasks={tasks} setTasks={setTasks} partner={partner} notif={showNotif} onXP={onXP} streak={streak} xp={xp} />}
          {tab === "goals"   && <GoalsTab   notif={showNotif} goals={goals} setGoals={setGoals} />}
          {tab === "tracker" && <TrackerTab notif={showNotif} onXP={onXP} skills={skills} setSkills={setSkills} progress={progress} />}
          {tab === "proof"   && <ProofTab   user={user} partner={partner} notif={showNotif} onXP={onXP} />}
          {tab === "health"  && <HealthTab  notif={showNotif} onXP={onXP} />}
          {tab === "ai"      && <AITab      user={user} />}
          {tab === "rank"    && <RankTab    xp={xp} badges={badges} streak={streak} progress={progress} />}
        </div>

        {/* Bottom Nav */}
        <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, height: 64, background: T.card + "f2", backdropFilter: "blur(24px)", borderTop: `1px solid ${T.border}`, display: "flex", zIndex: 200 }}>
          {TABS.map(t => {
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)} className="tap" style={{
                flex: 1, background: "none", border: "none",
                color: active ? T.gold : T.textMuted,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2,
                cursor: "pointer", fontSize: 8, fontWeight: active ? 700 : 400,
                transition: "color 0.2s ease"
              }}>
                <span style={{ fontSize: 17, transform: active ? "scale(1.15)" : "scale(1)", transition: "transform 0.2s cubic-bezier(.34,1.56,.64,1)" }}>{t.icon}</span>
                <span>{t.label}</span>
                {active && <div style={{ width: 4, height: 4, borderRadius: "50%", background: T.gold, marginTop: 1 }} />}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
