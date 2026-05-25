import { useState, useMemo, useEffect } from "react";

// ── Brand Tokens — Light Mode ────────────────────────────────────
const T = {
  green:      "#00C96B",   // P26 Green (darkened for light bg readability)
  greenLight: "#E6FFF4",   // green tint bg
  greenBright:"#00FF87",   // raw brand green (logo only)
  black:      "#0A0A0A",   // MonoBlack
  darkGray:   "#3D4F58",   // P26 Dark Gray
  gray:       "#6B7280",   // body text muted
  pageBg:     "#F5F6F8",   // page background
  white:      "#FFFFFF",   // card surface
  border:     "#E4E7EB",   // default borders
  borderHov:  "#00C96B",   // hover border
  text:       "#111827",   // primary text
  textMuted:  "#6B7280",   // secondary text
  textLight:  "#9CA3AF",   // placeholder / hints
  sidebarBg:  "#FFFFFF",   // sidebar background
  headerBg:   "#FFFFFF",   // header background
  sheet:      "1MpIbkNSm_8hr32DMlTJHYwSKICMZRsZz0oKXV-aKpR8",
};

// ── Source Detection ─────────────────────────────────────────────
const detectSource = (link) => {
  if (!link) return "none";
  if (link.includes("figma.com")) return "figma";
  if (link.includes("drive.google.com")) return "drive";
  if (link.includes("docs.google.com/presentation") || link.includes("docs.google.com/spreadsheets")) return "slides";
  if (link.includes("hubspot.com")) return "hubspot";
  return "web";
};

const SOURCE_CFG = {
  figma:   { label: "Figma",   color: "#E53935", bg: "#FFF0F0" },
  drive:   { label: "Drive",   color: "#1B8A4B", bg: "#E6FFF4" },
  slides:  { label: "Slides",  color: "#1A56DB", bg: "#EEF2FF" },
  hubspot: { label: "HubSpot", color: "#C2410C", bg: "#FFF3ED" },
  web:     { label: "Web App", color: "#1B8A4B", bg: "#E6FFF4" },
  none:    { label: "Pending", color: "#9CA3AF", bg: "#F3F4F6" },
};

const CAT_ICONS = {
  "All": "◈",
  "Website": "🌐",
  "Social Post": "📱",
  "Social and Web": "🔗",
  "Email": "✉️",
  "Product": "⚡",
  "Ads": "📣",
  "P26 Event materials": "🎪",
  "CAB Event materials": "🤝",
  "P26 Event Decks": "📊",
  "CRO Experiement": "🧪",
  "Poster Generator (AI)": "🤖",
  "Video": "🎬",
};

const CAT_ORDER = [
  "Website","Social Post","Social and Web","Email","Product",
  "Ads","P26 Event materials","CAB Event materials","P26 Event Decks",
  "CRO Experiement","Poster Generator (AI)","Video"
];

// ── CSV Parser ───────────────────────────────────────────────────
function parseSheetCSV(text) {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];
  const rows = lines.slice(1);
  const assets = [];
  let lastCat = "";
  let id = 1;
  rows.forEach(row => {
    const cols = [];
    let cur = "", inQ = false;
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '"') { inQ = !inQ; continue; }
      if (row[i] === ',' && !inQ) { cols.push(cur.trim()); cur = ""; continue; }
      cur += row[i];
    }
    cols.push(cur.trim());
    const [catRaw, name, platform, link] = cols;
    if (!name || name.toLowerCase().includes("and etc")) return;
    const cat = catRaw && catRaw.trim() ? catRaw.trim() : lastCat;
    if (catRaw && catRaw.trim()) lastCat = cat;
    const cleanLink = link && link.trim() ? link.trim() : null;
    assets.push({ id: id++, cat, name: name.trim(), platform: (platform||"").trim(), link: cleanLink, source: detectSource(cleanLink) });
  });
  return assets;
}

// ── Icons ────────────────────────────────────────────────────────
const IconSearch = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const IconExternal = () => (
  <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
    <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
  </svg>
);
const IconX = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" viewBox="0 0 24 24">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const IconRefresh = ({ spinning }) => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"
    style={{ animation: spinning ? "spin 0.8s linear infinite" : "none" }}>
    <polyline points="23 4 23 10 17 10"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
);
const IconSheet = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/>
  </svg>
);
const IconLink = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/>
  </svg>
);

// ── Source Badge ─────────────────────────────────────────────────
function SourceBadge({ source }) {
  const c = SOURCE_CFG[source] || SOURCE_CFG.none;
  return (
    <span style={{
      display:"inline-flex", alignItems:"center",
      background: c.bg, color: c.color,
      fontSize:10, fontWeight:700, letterSpacing:"0.06em",
      padding:"3px 8px", borderRadius:5, textTransform:"uppercase", whiteSpace:"nowrap",
      border:`1px solid ${c.color}22`,
    }}>{c.label}</span>
  );
}

// ── Platform Badge ───────────────────────────────────────────────
function PlatBadge({ platform }) {
  if (!platform) return null;
  return (
    <span style={{
      fontSize:10, fontWeight:500, color: T.textLight,
      padding:"2px 8px", borderRadius:4,
      background:"#F3F4F6", textTransform:"uppercase",
      letterSpacing:"0.05em", whiteSpace:"nowrap",
      border:"1px solid #E4E7EB",
    }}>{platform}</span>
  );
}

// ── Asset Card ───────────────────────────────────────────────────
function AssetCard({ asset }) {
  const [hov, setHov] = useState(false);
  const hasLink = !!asset.link;

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: T.white,
        border: `1.5px solid ${hov && hasLink ? T.borderHov : T.border}`,
        borderRadius: 12,
        padding: "18px 20px",
        display: "flex", flexDirection: "column", gap: 12,
        transition: "all 0.18s",
        transform: hov && hasLink ? "translateY(-2px)" : "none",
        boxShadow: hov && hasLink
          ? "0 4px 20px rgba(0,201,107,0.1), 0 1px 4px rgba(0,0,0,0.06)"
          : "0 1px 3px rgba(0,0,0,0.04)",
        cursor: hasLink ? "pointer" : "default",
      }}
    >
      {/* Top row: name + source */}
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:10 }}>
        <div style={{
          fontFamily:"'Barlow',sans-serif", fontSize:14, fontWeight:600,
          color: T.text, lineHeight:1.35, flex:1, minWidth:0,
          whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis",
        }}>{asset.name}</div>
        <SourceBadge source={asset.source} />
      </div>

      {/* Platform badge */}
      <div><PlatBadge platform={asset.platform} /></div>

      {/* Spacer */}
      <div style={{ flex:1 }} />

      {/* CTA */}
      <div style={{ borderTop:`1px solid ${T.border}`, paddingTop:12 }}>
        {hasLink ? (
          <a href={asset.link} target="_blank" rel="noopener noreferrer"
            style={{
              display:"inline-flex", alignItems:"center", gap:6,
              background: hov ? T.green : T.greenLight,
              color: hov ? "#FFFFFF" : T.green,
              fontSize:12, fontWeight:700,
              fontFamily:"'Barlow',sans-serif",
              padding:"7px 14px", borderRadius:7,
              textDecoration:"none", letterSpacing:"0.02em",
              transition:"all 0.15s",
              border:`1.5px solid ${hov ? T.green : "#C3F0DB"}`,
            }}
          >
            <IconExternal /> Open
          </a>
        ) : (
          <span style={{
            display:"inline-flex", alignItems:"center", gap:6,
            background:"#F9FAFB", color: T.textLight,
            fontSize:12, fontWeight:500, fontFamily:"'Barlow',sans-serif",
            padding:"7px 14px", borderRadius:7, letterSpacing:"0.02em",
            border:`1.5px solid ${T.border}`,
          }}>
            Coming soon
          </span>
        )}
      </div>
    </div>
  );
}

// ── Spinner ──────────────────────────────────────────────────────
function Spinner() {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"80px 20px", gap:14 }}>
      <div style={{
        width:32, height:32, borderRadius:"50%",
        border:`3px solid ${T.border}`,
        borderTopColor: T.green,
        animation:"spin 0.8s linear infinite",
      }}/>
      <div style={{ fontSize:13, color:T.textMuted }}>Fetching from Google Sheets…</div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ── Stat Pill ────────────────────────────────────────────────────
function StatPill({ value, label, accent }) {
  return (
    <div style={{
      display:"flex", flexDirection:"column", alignItems:"center",
      padding:"8px 20px",
      background: accent ? T.greenLight : "#F5F6F8",
      borderRadius:10,
      border:`1px solid ${accent ? "#C3F0DB" : T.border}`,
      minWidth:72,
    }}>
      <div style={{ fontSize:22, fontWeight:700, color: accent ? T.green : T.text, lineHeight:1, fontFamily:"'Barlow',sans-serif" }}>{value}</div>
      <div style={{ fontSize:10, color: accent ? T.green : T.textMuted, marginTop:3, letterSpacing:"0.07em", textTransform:"uppercase", fontWeight:500 }}>{label}</div>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────
export default function App() {
  const [assets, setAssets]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [lastSync, setLastSync]     = useState(null);
  const [search, setSearch]         = useState("");
  const [activeCategory, setActive] = useState("All");

  const SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${T.sheet}/export?format=csv&gid=0`;

  const fetchSheet = async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(SHEET_CSV_URL);
      if (!res.ok) throw new Error("Could not load sheet");
      const text = await res.text();
      const parsed = parseSheetCSV(text);
      if (parsed.length === 0) throw new Error("No data found in sheet");
      setAssets(parsed);
      setLastSync(new Date());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSheet(); }, []);

  const categories = useMemo(() => {
    const cats = [...new Set(assets.map(a => a.cat).filter(Boolean))];
    const ordered = CAT_ORDER.filter(c => cats.includes(c));
    cats.forEach(c => { if (!ordered.includes(c)) ordered.push(c); });
    return ["All", ...ordered];
  }, [assets]);

  const filtered = useMemo(() => {
    return assets.filter(a => {
      const catOk = activeCategory === "All" || a.cat === activeCategory;
      const q = search.toLowerCase().trim();
      const searchOk = !q || a.name.toLowerCase().includes(q) ||
        (a.platform||"").toLowerCase().includes(q) ||
        (a.cat||"").toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [assets, search, activeCategory]);

  const linkedCount = assets.filter(a => a.link).length;
  const fmtTime = (d) => d ? d.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }) : "";

  return (
    <div style={{ minHeight:"100vh", background:T.pageBg, fontFamily:"'Barlow',sans-serif", display:"flex", flexDirection:"column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow:wght@300;400;500;600;700&family=Playfair+Display:wght@700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        body { background:${T.pageBg}; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-track { background:#F5F6F8; }
        ::-webkit-scrollbar-thumb { background:#D1D5DB; border-radius:3px; }
        input::placeholder { color:${T.textLight}; }
        a { text-decoration:none; }
        @keyframes spin { to { transform:rotate(360deg); } }
        button:hover { opacity:0.85; }
      `}</style>

      {/* ── HEADER ───────────────────────────────────────────── */}
      <header style={{
        background: T.headerBg,
        borderBottom: `1px solid ${T.border}`,
        padding: "0 36px",
        height: 64,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 100,
        boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
      }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <img
            src="/propel26-logo.png"
            alt="Propel26"
            style={{ height:28, width:"auto", display:"block" }}
          />
          <div style={{
            width:1, height:24,
            background: T.border,
          }}/>
          <div style={{ fontSize:11, color:T.textLight, fontWeight:500, letterSpacing:"0.05em" }}>
            DESIGN ASSET VAULT
          </div>
        </div>

        {/* Right side controls */}
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {/* Live indicator */}
          {lastSync && (
            <div style={{
              display:"flex", alignItems:"center", gap:6,
              fontSize:11, color:T.green, fontWeight:500,
              background:T.greenLight, padding:"5px 10px", borderRadius:8,
              border:`1px solid #C3F0DB`,
            }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background:T.green, flexShrink:0 }}/>
              Live · {fmtTime(lastSync)}
            </div>
          )}
          {/* Sync */}
          <button onClick={fetchSheet} disabled={loading} style={{
            display:"flex", alignItems:"center", gap:6,
            background: T.white, color: T.darkGray,
            border:`1.5px solid ${T.border}`,
            fontSize:12, fontWeight:600, padding:"7px 14px", borderRadius:8,
            cursor: loading ? "not-allowed" : "pointer",
            fontFamily:"'Barlow',sans-serif", opacity: loading ? 0.6 : 1,
            transition:"all 0.15s",
          }}>
            <IconRefresh spinning={loading} />
            {loading ? "Syncing…" : "Sync"}
          </button>
          {/* Edit sheet */}
          <a href={`https://docs.google.com/spreadsheets/d/${T.sheet}/edit`}
            target="_blank" rel="noopener noreferrer"
            style={{
              display:"flex", alignItems:"center", gap:6,
              background: T.black, color: T.greenBright,
              border:`1.5px solid ${T.black}`,
              fontSize:12, fontWeight:600, padding:"7px 14px", borderRadius:8,
              fontFamily:"'Barlow',sans-serif", letterSpacing:"0.02em",
            }}>
            <IconSheet /> Edit Sheet
          </a>
        </div>
      </header>

      {/* ── HERO ─────────────────────────────────────────────── */}
      <div style={{
        background: T.white,
        borderBottom: `1px solid ${T.border}`,
        padding: "36px 36px 28px",
      }}>
        {/* Top tag */}
        <div style={{
          display:"inline-flex", alignItems:"center", gap:6,
          background: T.greenLight, color: T.green,
          fontSize:10, fontWeight:700, letterSpacing:"0.15em",
          padding:"4px 12px", borderRadius:20,
          border:`1px solid #C3F0DB`,
          textTransform:"uppercase", marginBottom:16,
        }}>
          <div style={{ width:5, height:5, borderRadius:"50%", background:T.green }}/>
          Pre-Event · Design Repository
        </div>

        <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", gap:24, flexWrap:"wrap" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:10 }}>
              <img src="/propel26-logo.png" alt="Propel26" style={{ height:36, width:"auto", display:"block" }} />
              <div style={{
                fontFamily:"'Barlow',sans-serif", fontSize:13, fontWeight:700,
                color: T.green, letterSpacing:"0.12em", textTransform:"uppercase",
                borderLeft:`2px solid ${T.green}`, paddingLeft:12,
              }}>Asset Vault</div>
            </div>
            <p style={{ fontSize:14, color:T.textMuted, fontWeight:400, lineHeight:1.6, maxWidth:480 }}>
              Every design asset, deck & collateral — live from Google Sheets.
              Edit the sheet and sync to see changes instantly.
            </p>
          </div>
          {/* Stats row */}
          <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            <StatPill value={assets.length} label="Total Assets" />
            <StatPill value={linkedCount} label="Linked" accent />
            <StatPill value={assets.length - linkedCount} label="Pending" />
            <StatPill value={categories.length - 1} label="Categories" />
          </div>
        </div>

        {/* Search */}
        <div style={{ position:"relative", maxWidth:500, marginTop:24 }}>
          <div style={{ position:"absolute", left:13, top:"50%", transform:"translateY(-50%)", color:T.textLight, pointerEvents:"none" }}>
            <IconSearch />
          </div>
          <input
            type="text"
            placeholder="Search assets by name, category or platform…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width:"100%",
              background: T.white,
              border:`1.5px solid ${search ? T.green : T.border}`,
              borderRadius:10, padding:"11px 40px 11px 40px",
              fontFamily:"'Barlow',sans-serif", fontSize:14,
              color:T.text, outline:"none", transition:"border-color 0.2s",
              boxShadow: search ? `0 0 0 3px rgba(0,201,107,0.1)` : "none",
            }}
          />
          {search && (
            <button onClick={() => setSearch("")} style={{
              position:"absolute", right:12, top:"50%", transform:"translateY(-50%)",
              background:"none", border:"none", cursor:"pointer", color:T.textLight, padding:4,
              display:"flex", alignItems:"center",
            }}><IconX /></button>
          )}
        </div>
      </div>

      {/* ── BODY ─────────────────────────────────────────────── */}
      <div style={{ display:"flex", flex:1, minHeight:0 }}>

        {/* ── Sidebar ────────────────────────────────────────── */}
        <aside style={{
          width:220, flexShrink:0,
          background: T.sidebarBg,
          borderRight:`1px solid ${T.border}`,
          padding:"20px 12px",
          overflowY:"auto",
          position:"sticky", top:64, height:"calc(100vh - 64px)",
        }}>
          <div style={{ fontSize:10, fontWeight:700, letterSpacing:"0.13em", color:T.textLight, textTransform:"uppercase", marginBottom:8, padding:"0 8px" }}>
            Categories
          </div>

          {categories.map(cat => {
            const count = cat === "All" ? assets.length : assets.filter(a => a.cat === cat).length;
            const isActive = activeCategory === cat;
            const icon = CAT_ICONS[cat] || "📁";
            return (
              <button key={cat} onClick={() => setActive(cat)} style={{
                width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between",
                padding:"8px 10px", borderRadius:8, border:"none", cursor:"pointer",
                background: isActive ? T.greenLight : "transparent",
                color: isActive ? T.green : T.textMuted,
                fontFamily:"'Barlow',sans-serif", fontSize:13,
                fontWeight: isActive ? 600 : 400, textAlign:"left",
                transition:"all 0.12s", marginBottom:2,
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background="#F5F6F8"; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background="transparent"; }}
              >
                <div style={{ display:"flex", alignItems:"center", gap:8, minWidth:0 }}>
                  <span style={{ fontSize:14, flexShrink:0 }}>{icon}</span>
                  <span style={{ whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", fontSize:12 }}>{cat}</span>
                </div>
                <span style={{
                  fontSize:10, fontWeight:600, flexShrink:0, marginLeft:4,
                  background: isActive ? "rgba(0,201,107,0.15)" : "#F3F4F6",
                  color: isActive ? T.green : T.textLight,
                  padding:"2px 7px", borderRadius:10, minWidth:22, textAlign:"center",
                }}>{count}</span>
              </button>
            );
          })}

          {/* Source legend */}
          <div style={{ marginTop:20, paddingTop:16, borderTop:`1px solid ${T.border}`, padding:"16px 8px 0" }}>
            <div style={{ fontSize:10, fontWeight:700, letterSpacing:"0.13em", color:T.textLight, textTransform:"uppercase", marginBottom:10 }}>
              Source Types
            </div>
            {Object.entries(SOURCE_CFG).filter(([k]) => k !== "none").map(([key, c]) => (
              <div key={key} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:7 }}>
                <div style={{ width:8, height:8, borderRadius:2, background:c.color, flexShrink:0 }}/>
                <span style={{ fontSize:12, color:T.textMuted }}>{c.label}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* ── Main Content ───────────────────────────────────── */}
        <main style={{ flex:1, padding:"24px 28px", overflowY:"auto", minWidth:0 }}>
          {/* Toolbar */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
              <span style={{ fontSize:14, fontWeight:600, color:T.text }}>
                {loading ? "Loading…" : `${filtered.length} asset${filtered.length !== 1 ? "s" : ""} found`}
              </span>
              {activeCategory !== "All" && (
                <span style={{
                  fontSize:11, fontWeight:600, background:T.greenLight, color:T.green,
                  padding:"3px 10px", borderRadius:12, border:`1px solid #C3F0DB`,
                }}>{activeCategory}</span>
              )}
              {search && (
                <span style={{
                  fontSize:11, fontWeight:500, background:"#F3F4F6", color:T.textMuted,
                  padding:"3px 10px", borderRadius:12, border:`1px solid ${T.border}`,
                }}>"{search}"</span>
              )}
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:11, color:T.textLight }}>
              <IconLink />
              {linkedCount}/{assets.length} linked
            </div>
          </div>

          {/* States */}
          {loading && <Spinner />}

          {!loading && error && (
            <div style={{
              textAlign:"center", padding:"50px 24px",
              background:"#FFF5F5", borderRadius:12,
              border:`1px solid #FED7D7`,
            }}>
              <div style={{ fontSize:15, fontWeight:600, color:"#E53935", marginBottom:8 }}>Could not load sheet</div>
              <div style={{ fontSize:13, color:T.textMuted, marginBottom:16 }}>{error}</div>
              <div style={{ fontSize:12, color:T.textMuted, marginBottom:20 }}>
                Make sure the sheet is set to <strong style={{color:T.text}}>"Anyone with the link can view"</strong>
              </div>
              <button onClick={fetchSheet} style={{
                background:T.green, color:"#fff", border:"none",
                fontSize:13, fontWeight:700, padding:"10px 22px", borderRadius:8,
                cursor:"pointer", fontFamily:"'Barlow',sans-serif",
              }}>Try Again</button>
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div style={{ textAlign:"center", padding:"60px 20px" }}>
              <div style={{ fontSize:32, marginBottom:12 }}>🔍</div>
              <div style={{ fontSize:15, fontWeight:600, color:T.text }}>No assets found</div>
              <div style={{ fontSize:13, color:T.textMuted, marginTop:6 }}>Try a different search term or category</div>
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <div style={{
              display:"grid",
              gridTemplateColumns:"repeat(auto-fill, minmax(240px, 1fr))",
              gap:12,
            }}>
              {filtered.map(asset => <AssetCard key={asset.id} asset={asset} />)}
            </div>
          )}
        </main>
      </div>

      {/* ── FOOTER ───────────────────────────────────────────── */}
      <footer style={{
        padding:"12px 36px",
        borderTop:`1px solid ${T.border}`,
        background:T.white,
        display:"flex", alignItems:"center", justifyContent:"space-between",
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <img src="/propel26-logo.png" alt="Propel26" style={{ height:16, width:"auto", opacity:0.5 }} />
          <div style={{ width:1, height:12, background:T.border }}/>
          <span style={{ fontSize:11, color:T.textLight, letterSpacing:"0.04em" }}>
            Pre-Event Phase
          </span>
        </div>
        <div style={{ fontSize:11, color:T.textLight, display:"flex", alignItems:"center", gap:5 }}>
          <IconSheet />
          Live from Google Sheets
          {lastSync && ` · Synced ${fmtTime(lastSync)}`}
        </div>
      </footer>
    </div>
  );
}
