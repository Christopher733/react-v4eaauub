import React, { useState, useEffect, useCallback } from "react";

/* ─── FONTS & KEYFRAMES ────────────────────────────────────────────── */
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&family=DM+Sans:wght@400;500;600&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'DM Sans', sans-serif; }
    @keyframes floatUp { 0%{transform:translateY(0) scale(1);opacity:0.15} 100%{transform:translateY(-120vh) scale(1.3);opacity:0} }
    @keyframes fadeUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:none} }
    @keyframes shimmer { 0%{background-position:200% center} 100%{background-position:-200% center} }
    @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.05)} }
    @keyframes spin { to{transform:rotate(360deg)} }
    .fadeup-1{animation:fadeUp 0.55s 0.05s both}
    .fadeup-2{animation:fadeUp 0.55s 0.15s both}
    .fadeup-3{animation:fadeUp 0.55s 0.25s both}
    .fadeup-4{animation:fadeUp 0.55s 0.35s both}
    .fadeup-5{animation:fadeUp 0.55s 0.45s both}
    .hero-btn:hover{transform:translateY(-2px)!important;box-shadow:0 14px 32px rgba(56,189,248,0.45)!important}
    .card-hover:hover{transform:translateY(-5px);box-shadow:0 20px 48px rgba(0,0,0,0.1)!important}
    .row-hover:hover{background:#f8fafc!important}
    input:focus,textarea:focus,select:focus{outline:none!important;border-color:#38bdf8!important}
  `}</style>
);

/* ─── CONSTANTS ────────────────────────────────────────────────────── */
const C = {
  navy:"#0c1a2e", navyMid:"#162843", sky:"#38bdf8", skyLight:"#e0f2fe",
  white:"#fff", offWhite:"#f8fafc", muted:"#64748b", border:"#e2e8f0",
  green:"#10b981", purple:"#8b5cf6", red:"#ef4444", amber:"#f59e0b",
};

const WATERS = [
  { id:"alkaline", name:"Alkaline", tagline:"pH 8.5+ · Ionized", color:C.sky, bg:"#f0f9ff", accent:"#bae6fd", dropColor:"#38bdf8",
    desc:"Enriched with minerals for a smooth, clean taste. Supports hydration at a cellular level.",
    features:["Ionized & Balanced","Mineral-Enriched","Smooth Taste"],
    sizes:[{label:"5 Gallons",price:30},{label:"10 Gallons",price:55},{label:"20 Gallons",price:100}] },
  { id:"purified", name:"Purified", tagline:"RO Filtered · Pure", color:C.green, bg:"#f0fdf4", accent:"#bbf7d0", dropColor:"#10b981",
    desc:"Multi-stage reverse osmosis filtration. Zero contaminants, zero compromise.",
    features:["RO Filtered","Zero Contaminants","Crisp & Clean"],
    sizes:[{label:"5 Gallons",price:25},{label:"10 Gallons",price:45},{label:"20 Gallons",price:80}] },
  { id:"mineral", name:"Mineral", tagline:"Spring Source · Rich", color:C.purple, bg:"#faf5ff", accent:"#ddd6fe", dropColor:"#8b5cf6",
    desc:"Naturally sourced with balanced mineral content. Crisp taste, straight from the spring.",
    features:["Natural Source","Mineral-Rich","Spring Fresh"],
    sizes:[{label:"5 Gallons",price:35},{label:"10 Gallons",price:65},{label:"20 Gallons",price:120}] },
];

const STATUS_META = {
  pending:   { label:"Pending",    color:"#f59e0b", bg:"#fffbeb", border:"#fde68a" },
  confirmed: { label:"Confirmed",  color:"#3b82f6", bg:"#eff6ff", border:"#bfdbfe" },
  delivered: { label:"Delivered",  color:"#10b981", bg:"#f0fdf4", border:"#bbf7d0" },
  cancelled: { label:"Cancelled",  color:"#ef4444", bg:"#fff1f2", border:"#fecdd3" },
};

const ADMIN_EMAIL = "admin@aquastation.com";
const ADMIN_PASS  = "admin123";

/* ─── DB LAYER (localStorage) ──────────────────────────────────────── */
const DB = {
  async getUsers() {
    try { const r = localStorage.getItem("db:users"); return r ? JSON.parse(r) : []; }
    catch { return []; }
  },
  async saveUsers(u) { localStorage.setItem("db:users", JSON.stringify(u)); },
  async getOrders() {
    try { const r = localStorage.getItem("db:orders"); return r ? JSON.parse(r) : []; }
    catch { return []; }
  },
  async saveOrders(o) { localStorage.setItem("db:orders", JSON.stringify(o)); },
  async nextId(key) {
    try { const n = parseInt(localStorage.getItem(`db:seq:${key}`) || "0") + 1; localStorage.setItem(`db:seq:${key}`, String(n)); return n; }
    catch { return Date.now(); }
  },
  async addUser(u) { const users = await DB.getUsers(); const id = await DB.nextId("user"); const nu = {...u, id, createdAt: new Date().toISOString()}; await DB.saveUsers([...users, nu]); return nu; },
  async findUser(email) { const users = await DB.getUsers(); return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null; },
  async addOrder(o) { const orders = await DB.getOrders(); const id = await DB.nextId("order"); const no = {...o, id, status:"pending", createdAt: new Date().toISOString()}; await DB.saveOrders([...orders, no]); return no; },
  async updateOrderStatus(id, status) { const orders = await DB.getOrders(); const updated = orders.map(o => o.id === id ? {...o, status} : o); await DB.saveOrders(updated); },
  async seedIfEmpty() {
    const users = await DB.getUsers();
    if (users.length > 0) return;
    const sampleUsers = [
      { id:1, name:"Maria Santos",   email:"maria@email.com",   phone:"09171234567", address:"123 Rizal St, Quezon City",  password:"pass123", createdAt:"2025-01-10T08:00:00Z" },
      { id:2, name:"Juan dela Cruz", email:"juan@email.com",    phone:"09181234567", address:"456 Mabini Ave, Makati",     password:"pass123", createdAt:"2025-01-12T10:00:00Z" },
      { id:3, name:"Ana Reyes",      email:"ana@email.com",     phone:"09191234567", address:"789 Luna St, Pasig",         password:"pass123", createdAt:"2025-01-15T09:00:00Z" },
    ];
    const sampleOrders = [
      { id:1, userId:1, userName:"Maria Santos",   userEmail:"maria@email.com",   waterType:"alkaline", waterName:"Alkaline", size:"10 Gallons", qty:2, total:110, address:"123 Rizal St, Quezon City", delivery:"today",    notes:"",              status:"delivered", createdAt:"2025-02-01T08:30:00Z" },
      { id:2, userId:2, userName:"Juan dela Cruz", userEmail:"juan@email.com",    waterType:"purified", waterName:"Purified", size:"5 Gallons",  qty:3, total:75,  address:"456 Mabini Ave, Makati",    delivery:"tomorrow", notes:"Call before",   status:"confirmed", createdAt:"2025-02-03T11:00:00Z" },
      { id:3, userId:1, userName:"Maria Santos",   userEmail:"maria@email.com",   waterType:"mineral",  waterName:"Mineral",  size:"20 Gallons", qty:1, total:120, address:"123 Rizal St, Quezon City", delivery:"today",    notes:"",              status:"pending",   createdAt:"2025-02-05T09:15:00Z" },
      { id:4, userId:3, userName:"Ana Reyes",      userEmail:"ana@email.com",     waterType:"purified", waterName:"Purified", size:"10 Gallons", qty:2, total:90,  address:"789 Luna St, Pasig",        delivery:"today",    notes:"Gate code 1234",status:"pending",   createdAt:"2025-02-06T14:00:00Z" },
    ];
    localStorage.setItem("db:users",     JSON.stringify(sampleUsers));
    localStorage.setItem("db:orders",    JSON.stringify(sampleOrders));
    localStorage.setItem("db:seq:user",  "3");
    localStorage.setItem("db:seq:order", "4");
  }
};

/* ─── SHARED UI ATOMS ──────────────────────────────────────────────── */
const WaterDrop = ({ color=C.sky, size=40 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path d="M24 4C24 4 8 20 8 31a16 16 0 0 0 32 0C40 20 24 4 24 4Z" fill={color} opacity="0.14"/>
    <path d="M24 9C24 9 12 22 12 31a12 12 0 0 0 24 0C36 22 24 9 24 9Z" fill={color} opacity="0.3"/>
    <path d="M24 14C24 14 16 25 16 31a8 8 0 0 0 16 0C32 25 24 14 24 14Z" fill={color}/>
    <path d="M20 27c0-3 2.5-6.5 4-8" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.65"/>
  </svg>
);

const Badge = ({ children, color=C.sky }) => (
  <span style={{ display:"inline-block", padding:"4px 12px", borderRadius:100, background:`${color}18`, color, fontSize:11, fontWeight:700, letterSpacing:"0.07em", textTransform:"uppercase" }}>{children}</span>
);

const StatusBadge = ({ status }) => {
  const m = STATUS_META[status] || STATUS_META.pending;
  return <span style={{ padding:"4px 10px", borderRadius:100, fontSize:11, fontWeight:700, background:m.bg, color:m.color, border:`1px solid ${m.border}`, letterSpacing:"0.04em" }}>{m.label}</span>;
};

const Btn = ({ children, onClick, variant="primary", style:s={}, disabled=false }) => {
  const styles = {
    primary: { background:C.sky, color:C.navy },
    dark:    { background:C.navy, color:"#fff" },
    outline: { background:"transparent", color:C.navy, border:`1.5px solid ${C.border}` },
    ghost:   { background:"transparent", color:C.muted, border:"none" },
    danger:  { background:"#fff1f2", color:C.red, border:`1px solid #fecdd3` },
    green:   { background:"#f0fdf4", color:C.green, border:`1px solid #bbf7d0` },
  };
  return (
    <button onClick={disabled ? undefined : onClick} disabled={disabled}
      style={{ fontFamily:"'Sora',sans-serif", fontWeight:600, fontSize:14, padding:"12px 24px", borderRadius:11, border:"none", cursor:disabled?"not-allowed":"pointer", transition:"all 0.2s", opacity:disabled?0.45:1, ...styles[variant], ...s }}
      onMouseEnter={e=>{ if(!disabled){e.currentTarget.style.opacity="0.85"; e.currentTarget.style.transform="translateY(-1px)";} }}
      onMouseLeave={e=>{ e.currentTarget.style.opacity="1"; e.currentTarget.style.transform="none"; }}>
      {children}
    </button>
  );
};

const Input = ({ label, type="text", placeholder, value, onChange, required, style:s={} }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
    {label && <label style={{ fontSize:13, fontWeight:600, color:"#475569" }}>{label}{required && <span style={{color:C.sky}}> *</span>}</label>}
    <input type={type} placeholder={placeholder} value={value} onChange={onChange}
      style={{ padding:"12px 16px", borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:14, color:C.navy, background:"#fff", transition:"border-color 0.2s", width:"100%", ...s }} />
  </div>
);

const Spinner = () => (
  <div style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:40 }}>
    <div style={{ width:32, height:32, border:`3px solid ${C.border}`, borderTopColor:C.sky, borderRadius:"50%", animation:"spin 0.7s linear infinite" }} />
  </div>
);

/* ─── NAV ──────────────────────────────────────────────────────────── */
const Nav = ({ page, setPage, user, onLogout }) => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const h = () => setScrolled(window.scrollY > 20); window.addEventListener("scroll", h); return () => window.removeEventListener("scroll", h); }, []);
  const isLight = ["landing"].includes(page);
  const txtColor = (!isLight || scrolled) ? C.navy : "#fff";
  return (
    <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:200, height:62, padding:"0 28px", display:"flex", alignItems:"center", justifyContent:"space-between", background: scrolled||!isLight ? "rgba(255,255,255,0.96)" : "transparent", backdropFilter: scrolled||!isLight ? "blur(14px)" : "none", borderBottom: scrolled||!isLight ? `1px solid ${C.border}` : "none", transition:"all 0.3s" }}>
      <div onClick={() => setPage("landing")} style={{ display:"flex", alignItems:"center", gap:7, cursor:"pointer" }}>
        <WaterDrop color={C.sky} size={26}/>
        <span style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:16, color:txtColor, letterSpacing:"-0.02em" }}>Aqua<span style={{color:C.sky}}>Station</span></span>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:4 }}>
        {["home"].map(p => (
          <button key={p} onClick={() => setPage(p)} style={{ background:"none", border:"none", cursor:"pointer", padding:"7px 13px", borderRadius:8, fontSize:13, fontWeight:500, color: page===p ? C.sky : txtColor, textTransform:"capitalize", transition:"color 0.2s" }}>{p}</button>
        ))}
        {user?.isAdmin && (
          <button onClick={() => setPage("admin")} style={{ background:page==="admin"?`${C.sky}18`:"none", border:"none", cursor:"pointer", padding:"7px 13px", borderRadius:8, fontSize:13, fontWeight:600, color:page==="admin"?C.sky:txtColor }}>Admin ⚡</button>
        )}
        {user && !user.isAdmin && (
          <button onClick={() => setPage("order")} style={{ background:page==="order"?`${C.sky}18`:"none", border:"none", cursor:"pointer", padding:"7px 13px", borderRadius:8, fontSize:13, fontWeight:600, color:page==="order"?C.sky:txtColor }}>Order Now</button>
        )}
        {user ? (
          <div style={{ display:"flex", alignItems:"center", gap:8, marginLeft:4 }}>
            <div style={{ width:32, height:32, borderRadius:"50%", background:user.isAdmin?"linear-gradient(135deg,#f59e0b,#ef4444)":C.sky, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Sora',sans-serif", fontWeight:700, fontSize:13, color:user.isAdmin?"#fff":C.navy }}>
              {user.name[0].toUpperCase()}
            </div>
            <span style={{ fontSize:13, color:txtColor, fontWeight:500 }}>{user.name.split(" ")[0]}</span>
            <Btn variant="ghost" onClick={onLogout} style={{ padding:"7px 12px", fontSize:12, color:C.muted }}>Sign out</Btn>
          </div>
        ) : (
          <div style={{ display:"flex", gap:6, marginLeft:4 }}>
            <Btn variant="ghost" onClick={() => setPage("login")} style={{ padding:"8px 14px", fontSize:13, color:txtColor }}>Log in</Btn>
            <Btn variant="primary" onClick={() => setPage("register")} style={{ padding:"8px 18px", fontSize:13 }}>Sign up</Btn>
          </div>
        )}
      </div>
    </nav>
  );
};

/* ─── LANDING ──────────────────────────────────────────────────────── */
const Landing = ({ setPage }) => (
  <div>
    {/* Hero */}
    <section style={{ minHeight:"100vh", background:`linear-gradient(155deg,${C.navy} 0%,#0f2744 55%,#0a3d5c 100%)`, display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden", paddingTop:62 }}>
      {Array.from({length:10},(_,i)=>(
        <div key={i} style={{ position:"absolute", left:`${8+(i*9.5)%88}%`, bottom:`-${10+(i*13)%30}%`, width:`${14+(i*9)%22}px`, height:`${14+(i*9)%22}px`, borderRadius:"50%", background:`rgba(56,189,248,${0.05+(i*0.02)%0.12})`, border:"1px solid rgba(56,189,248,0.12)", animation:`floatUp ${7+(i*1.4)%7}s ${(i*0.7)%5}s linear infinite` }} />
      ))}
      <div style={{ position:"absolute", top:"18%", left:"8%", width:360, height:360, borderRadius:"50%", background:"radial-gradient(circle,rgba(56,189,248,0.07) 0%,transparent 70%)", pointerEvents:"none" }} />
      <div style={{ textAlign:"center", zIndex:1, maxWidth:700, padding:"0 24px" }}>
        <div className="fadeup-1"><Badge color={C.sky}>Fresh · Clean · Delivered</Badge></div>
        <h1 className="fadeup-2" style={{ fontFamily:"'Sora',sans-serif", fontSize:"clamp(40px,7vw,72px)", fontWeight:800, color:"#fff", lineHeight:1.08, letterSpacing:"-0.03em", margin:"20px 0 22px" }}>
          Pure Water,<br/>
          <span style={{ background:"linear-gradient(90deg,#38bdf8,#7dd3fc,#38bdf8)", backgroundSize:"200% auto", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", animation:"shimmer 3s linear infinite", display:"inline-block" }}>Delivered Fresh</span>
        </h1>
        <p className="fadeup-3" style={{ fontSize:17, color:"rgba(255,255,255,0.6)", lineHeight:1.75, marginBottom:38 }}>Choose from Alkaline, Purified, or Mineral water. Order online, get it at your door — same day.</p>
        <div className="fadeup-4" style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
          <button className="hero-btn" onClick={() => setPage("register")} style={{ background:C.sky, color:C.navy, fontFamily:"'Sora',sans-serif", fontWeight:700, fontSize:15, padding:"15px 34px", borderRadius:13, border:"none", cursor:"pointer", transition:"all 0.25s", boxShadow:"0 8px 24px rgba(56,189,248,0.3)" }}>Order Now — It's Free</button>
          <Btn variant="outline" onClick={() => setPage("home")} style={{ color:"#fff", borderColor:"rgba(255,255,255,0.25)", padding:"15px 28px" }}>View Products →</Btn>
        </div>
        <div className="fadeup-5" style={{ display:"flex", gap:48, justifyContent:"center", marginTop:60, flexWrap:"wrap" }}>
          {[["500+","Happy Customers"],["3","Water Types"],["Same Day","Delivery"]].map(([v,l]) => (
            <div key={l} style={{ textAlign:"center" }}>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:26, fontWeight:800, color:C.sky }}>{v}</div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.45)", marginTop:4 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Features */}
    <section style={{ padding:"88px 32px", background:C.offWhite }}>
      <div style={{ maxWidth:960, margin:"0 auto", textAlign:"center" }}>
        <Badge color={C.sky}>Why AquaStation</Badge>
        <h2 style={{ fontFamily:"'Sora',sans-serif", fontSize:"clamp(26px,4vw,40px)", fontWeight:800, color:C.navy, margin:"18px 0 52px", letterSpacing:"-0.02em" }}>Hydration made effortless</h2>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))", gap:24 }}>
          {[{icon:"💧",t:"3 Water Types",d:"Alkaline, Purified, and Mineral — pick what fits your lifestyle."},{icon:"🚚",t:"Same-Day Delivery",d:"Order before noon and get your water delivered today."},{icon:"✅",t:"Quality Tested",d:"Every batch is lab-tested for purity and safety."},{icon:"💬",t:"Easy Ordering",d:"Sign up once, reorder in seconds — no hassle."}].map(f=>(
            <div key={f.t} className="card-hover" style={{ background:"#fff", borderRadius:18, padding:"34px 26px", border:`1px solid ${C.border}`, transition:"all 0.25s", cursor:"default" }}>
              <div style={{ fontSize:34, marginBottom:16 }}>{f.icon}</div>
              <div style={{ fontFamily:"'Sora',sans-serif", fontWeight:700, fontSize:16, color:C.navy, marginBottom:10 }}>{f.t}</div>
              <div style={{ fontSize:13, color:C.muted, lineHeight:1.7 }}>{f.d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Water preview */}
    <section style={{ padding:"72px 32px", background:"#fff" }}>
      <div style={{ maxWidth:960, margin:"0 auto", textAlign:"center" }}>
        <h2 style={{ fontFamily:"'Sora',sans-serif", fontSize:"clamp(24px,4vw,36px)", fontWeight:800, color:C.navy, marginBottom:44, letterSpacing:"-0.02em" }}>Our Water Selection</h2>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))", gap:22 }}>
          {WATERS.map(w=>(
            <div key={w.id} className="card-hover" style={{ background:w.bg, borderRadius:20, padding:"38px 26px", border:`1.5px solid ${w.accent}`, transition:"all 0.25s", cursor:"default" }}>
              <WaterDrop color={w.dropColor} size={54}/>
              <div style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:21, color:C.navy, margin:"16px 0 5px" }}>{w.name} Water</div>
              <div style={{ fontSize:11, fontWeight:700, color:w.color, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:13 }}>{w.tagline}</div>
              <div style={{ fontSize:13, color:C.muted, lineHeight:1.7, marginBottom:18 }}>{w.desc}</div>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:20, fontWeight:800, color:C.navy }}>from ₱{w.sizes[0].price}<span style={{ fontSize:12, fontWeight:400, color:C.muted }}>/5 gal</span></div>
            </div>
          ))}
        </div>
        <div style={{ marginTop:44 }}>
          <Btn variant="dark" onClick={() => setPage("register")} style={{ padding:"15px 38px", fontSize:15 }}>Get Started — Sign Up Free</Btn>
        </div>
      </div>
    </section>

    {/* CTA */}
    <section style={{ padding:"72px 32px", background:`linear-gradient(135deg,${C.navy},#0a3d5c)`, textAlign:"center" }}>
      <WaterDrop color={C.sky} size={50}/>
      <h2 style={{ fontFamily:"'Sora',sans-serif", fontSize:"clamp(24px,4vw,34px)", fontWeight:800, color:"#fff", margin:"18px 0 12px", letterSpacing:"-0.02em" }}>Ready for cleaner water?</h2>
      <p style={{ color:"rgba(255,255,255,0.55)", fontSize:15, marginBottom:32 }}>Create a free account and place your first order in under 2 minutes.</p>
      <Btn variant="primary" onClick={() => setPage("register")} style={{ padding:"15px 38px", fontSize:15 }}>Create Free Account →</Btn>
    </section>

    <footer style={{ background:C.navy, padding:"28px 32px", textAlign:"center" }}>
      <div style={{ display:"flex", alignItems:"center", gap:7, justifyContent:"center", marginBottom:10 }}>
        <WaterDrop color={C.sky} size={20}/><span style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:14, color:"#fff" }}>Aqua<span style={{color:C.sky}}>Station</span></span>
      </div>
      <p style={{ color:"rgba(255,255,255,0.3)", fontSize:12 }}>© 2025 AquaStation. Pure water, every time.</p>
    </footer>
  </div>
);

/* ─── HOME / PRODUCTS ──────────────────────────────────────────────── */
const Home = ({ setPage, user }) => (
  <div style={{ paddingTop:62, background:C.offWhite, minHeight:"100vh" }}>
    <div style={{ background:`linear-gradient(135deg,${C.navy},#0a3d5c)`, padding:"68px 32px 56px", textAlign:"center" }}>
      <Badge color={C.sky}>Our Products</Badge>
      <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:"clamp(26px,5vw,44px)", fontWeight:800, color:"#fff", margin:"16px 0 10px", letterSpacing:"-0.02em" }}>Water for every need</h1>
      <p style={{ color:"rgba(255,255,255,0.55)", fontSize:15 }}>Three types, multiple sizes — always fresh.</p>
    </div>
    <div style={{ maxWidth:1020, margin:"0 auto", padding:"56px 24px" }}>
      {WATERS.map(w => (
        <div key={w.id} style={{ background:"#fff", borderRadius:22, border:`1.5px solid ${C.border}`, marginBottom:26, overflow:"hidden", display:"grid", gridTemplateColumns:"1fr 1.6fr" }}>
          <div style={{ background:w.bg, padding:"44px 36px", borderRight:`1px solid ${w.accent}`, display:"flex", flexDirection:"column", gap:14, justifyContent:"center" }}>
            <WaterDrop color={w.dropColor} size={60}/>
            <div>
              <div style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:26, color:C.navy, marginBottom:3 }}>{w.name} Water</div>
              <div style={{ fontSize:11, fontWeight:700, color:w.color, textTransform:"uppercase", letterSpacing:"0.08em" }}>{w.tagline}</div>
            </div>
            <p style={{ fontSize:13, color:C.muted, lineHeight:1.75, margin:0 }}>{w.desc}</p>
            <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
              {w.features.map(f => (
                <div key={f} style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:18, height:18, borderRadius:"50%", background:`${w.color}20`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5l2 2 4-4" stroke={w.color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                  <span style={{ fontSize:13, color:C.navy, fontWeight:500 }}>{f}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ padding:"44px 36px" }}>
            <div style={{ fontFamily:"'Sora',sans-serif", fontWeight:700, fontSize:14, color:C.navy, marginBottom:20 }}>Pricing</div>
            <div style={{ display:"flex", flexDirection:"column", gap:12, marginBottom:28 }}>
              {w.sizes.map(s => (
                <div key={s.label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"15px 20px", borderRadius:13, border:`1.5px solid ${C.border}`, background:C.offWhite }}>
                  <div><div style={{ fontFamily:"'Sora',sans-serif", fontWeight:700, fontSize:15, color:C.navy }}>{s.label}</div><div style={{ fontSize:11, color:C.muted }}>per container</div></div>
                  <div style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:22, color:w.color }}>₱{s.price}</div>
                </div>
              ))}
            </div>
            <Btn variant="dark" onClick={() => setPage(user ? "order" : "register")} style={{ width:"100%", textAlign:"center", padding:"14px" }}>
              {user ? `Order ${w.name} →` : "Sign up to Order →"}
            </Btn>
          </div>
        </div>
      ))}
    </div>
  </div>
);

/* ─── AUTH ─────────────────────────────────────────────────────────── */
const AuthWrap = ({ children, title, subtitle }) => (
  <div style={{ minHeight:"100vh", background:`linear-gradient(155deg,${C.navy} 0%,#0f2744 60%,#0a3d5c 100%)`, display:"flex", alignItems:"center", justifyContent:"center", padding:"80px 24px 40px" }}>
    <div style={{ width:"100%", maxWidth:440 }}>
      <div style={{ textAlign:"center", marginBottom:32 }}>
        <WaterDrop color={C.sky} size={42}/>
        <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:26, fontWeight:800, color:"#fff", margin:"14px 0 7px", letterSpacing:"-0.02em" }}>{title}</h1>
        <p style={{ color:"rgba(255,255,255,0.5)", fontSize:14 }}>{subtitle}</p>
      </div>
      <div style={{ background:"#fff", borderRadius:22, padding:"38px 34px", boxShadow:"0 28px 72px rgba(0,0,0,0.28)" }}>{children}</div>
    </div>
  </div>
);

const Register = ({ setPage, onRegister }) => {
  const [f, setF] = useState({ name:"", email:"", phone:"", address:"", password:"", confirm:"" });
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const set = k => e => setF(p => ({...p, [k]:e.target.value}));
  const submit = async () => {
    if (!f.name||!f.email||!f.phone||!f.address||!f.password) return setErr("Please fill in all required fields.");
    if (f.password !== f.confirm) return setErr("Passwords don't match.");
    if (f.password.length < 6) return setErr("Password must be at least 6 characters.");
    const exists = await DB.findUser(f.email);
    if (exists) return setErr("An account with this email already exists.");
    setLoading(true); setErr("");
    const user = await DB.addUser({ name:f.name, email:f.email, phone:f.phone, address:f.address, password:f.password });
    setLoading(false);
    onRegister(user);
  };
  return (
    <AuthWrap title="Create Account" subtitle="Sign up to start ordering fresh water">
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <Input label="Full Name" placeholder="Maria Santos" value={f.name} onChange={set("name")} required/>
          <Input label="Phone" type="tel" placeholder="09XX XXX XXXX" value={f.phone} onChange={set("phone")} required/>
        </div>
        <Input label="Email Address" type="email" placeholder="you@email.com" value={f.email} onChange={set("email")} required/>
        <Input label="Delivery Address" placeholder="House no., Street, Barangay" value={f.address} onChange={set("address")} required/>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <Input label="Password" type="password" placeholder="Min. 6 chars" value={f.password} onChange={set("password")} required/>
          <Input label="Confirm Password" type="password" placeholder="Repeat" value={f.confirm} onChange={set("confirm")} required/>
        </div>
        {err && <div style={{ background:"#fff1f2", border:"1px solid #fecdd3", borderRadius:9, padding:"10px 14px", fontSize:13, color:C.red }}>{err}</div>}
        <Btn variant="dark" onClick={submit} disabled={loading} style={{ width:"100%", textAlign:"center", padding:"14px", marginTop:4 }}>
          {loading ? "Creating account…" : "Create Account →"}
        </Btn>
        <p style={{ textAlign:"center", fontSize:13, color:C.muted, margin:0 }}>Already have an account? <span onClick={() => setPage("login")} style={{ color:C.sky, fontWeight:600, cursor:"pointer" }}>Log in</span></p>
      </div>
    </AuthWrap>
  );
};

const Login = ({ setPage, onLogin }) => {
  const [f, setF] = useState({ email:"", password:"" });
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const set = k => e => setF(p => ({...p, [k]:e.target.value}));
  const submit = async () => {
    if (!f.email||!f.password) return setErr("Please fill in all fields.");
    if (f.email === ADMIN_EMAIL && f.password === ADMIN_PASS) { onLogin({ id:0, name:"Admin", email:ADMIN_EMAIL, isAdmin:true }); return; }
    setLoading(true); setErr("");
    const user = await DB.findUser(f.email);
    setLoading(false);
    if (!user || user.password !== f.password) return setErr("Incorrect email or password.");
    onLogin(user);
  };
  return (
    <AuthWrap title="Welcome back" subtitle="Log in to your AquaStation account">
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        <Input label="Email Address" type="email" placeholder="you@email.com" value={f.email} onChange={set("email")} required/>
        <Input label="Password" type="password" placeholder="Your password" value={f.password} onChange={set("password")} required/>
        {err && <div style={{ background:"#fff1f2", border:"1px solid #fecdd3", borderRadius:9, padding:"10px 14px", fontSize:13, color:C.red }}>{err}</div>}
        <Btn variant="dark" onClick={submit} disabled={loading} style={{ width:"100%", textAlign:"center", padding:"14px" }}>
          {loading ? "Logging in…" : "Log in →"}
        </Btn>
        <div style={{ background:C.offWhite, borderRadius:10, padding:"10px 14px", fontSize:12, color:C.muted }}>
          Admin login: <strong>{ADMIN_EMAIL}</strong> / <strong>{ADMIN_PASS}</strong>
        </div>
        <p style={{ textAlign:"center", fontSize:13, color:C.muted, margin:0 }}>No account? <span onClick={() => setPage("register")} style={{ color:C.sky, fontWeight:600, cursor:"pointer" }}>Sign up free</span></p>
      </div>
    </AuthWrap>
  );
};

/* ─── ORDER ────────────────────────────────────────────────────────── */
const OSTEPS = ["Water Type","Size & Qty","Delivery","Confirm"];
const Order = ({ user, onOrderPlaced }) => {
  const [step, setStep] = useState(0);
  const [selType, setSelType] = useState(null);
  const [selSize, setSelSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [delivery, setDelivery] = useState("today");
  const [notes, setNotes] = useState("");
  const [address, setAddress] = useState(user?.address || "");
  const [done, setDone] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const water = WATERS.find(w => w.id === selType);
  const size = water?.sizes.find(s => s.label === selSize);
  const total = size ? size.price * qty : 0;
  const canNext = [selType, selSize, address, true];

  const placeOrder = async () => {
    setLoading(true);
    const o = await DB.addOrder({ userId:user.id, userName:user.name, userEmail:user.email, waterType:selType, waterName:water.name, size:selSize, qty, total, address, delivery, notes });
    setPlacedOrder(o);
    setLoading(false);
    setDone(true);
    onOrderPlaced?.();
  };

  if (done && placedOrder) return (
    <div style={{ minHeight:"100vh", background:C.offWhite, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Sora',sans-serif", padding:"80px 24px" }}>
      <div style={{ textAlign:"center", maxWidth:420 }}>
        <div style={{ width:82, height:82, borderRadius:"50%", background:"#f0fdf4", border:`2px solid ${C.green}`, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 26px" }}>
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none"><path d="M8 18l7 7L30 12" stroke={C.green} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
        <h2 style={{ fontSize:26, fontWeight:800, color:C.navy, marginBottom:10 }}>Order Confirmed! 🎉</h2>
        <p style={{ color:C.muted, fontSize:14, lineHeight:1.7, marginBottom:28 }}>Hey <strong>{user.name}</strong>, your <strong>{qty}x {selSize}</strong> of <strong>{water?.name} Water</strong> is on its way.</p>
        <div style={{ background:"#fff", borderRadius:16, padding:"20px 24px", border:`1px solid ${C.border}`, marginBottom:26, textAlign:"left" }}>
          {[["Order #", `#${placedOrder.id}`],["Delivery", delivery==="today"?"Today":"Tomorrow"],["Address", address],["Total", `₱${total.toLocaleString()}`]].map(([k,v])=>(
            <div key={k} style={{ display:"flex", justifyContent:"space-between", marginBottom:10, fontSize:14 }}>
              <span style={{ color:C.muted }}>{k}</span><span style={{ color:C.navy, fontWeight:600, maxWidth:"60%", textAlign:"right" }}>{v}</span>
            </div>
          ))}
        </div>
        <Btn variant="dark" onClick={() => { setDone(false); setStep(0); setSelType(null); setSelSize(null); setQty(1); }} style={{ padding:"13px 34px" }}>Place Another Order</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:C.offWhite, padding:"82px 16px 48px", fontFamily:"'Sora',sans-serif" }}>
      <div style={{ maxWidth:640, margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:36 }}>
          <h1 style={{ fontSize:26, fontWeight:800, color:C.navy, marginBottom:5, letterSpacing:"-0.02em" }}>Place an Order</h1>
          <p style={{ color:C.muted, fontSize:14 }}>Hey {user?.name} 👋 — what would you like today?</p>
        </div>
        {/* Step indicator */}
        <div style={{ display:"flex", alignItems:"center", marginBottom:36 }}>
          {OSTEPS.map((s,i)=>(
            <div key={i} style={{ display:"flex", alignItems:"center", flex:i<OSTEPS.length-1?1:"none" }}>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:5 }}>
                <div style={{ width:32, height:32, borderRadius:"50%", background:i<step?C.navy:i===step?C.sky:C.border, color:i<=step?(i===step?C.navy:"#fff"):C.muted, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, transition:"all 0.3s", boxShadow:i===step?`0 0 0 5px ${C.sky}30`:"none" }}>
                  {i<step?<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 6.5l3 3L11 3.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>:i+1}
                </div>
                <span style={{ fontSize:10, color:i===step?C.navy:C.muted, fontWeight:i===step?700:400, whiteSpace:"nowrap" }}>{s}</span>
              </div>
              {i<OSTEPS.length-1&&<div style={{ flex:1, height:2, background:i<step?C.navy:C.border, margin:"0 7px", marginBottom:20, borderRadius:2, transition:"background 0.3s" }}/>}
            </div>
          ))}
        </div>

        {step===0 && <div style={{ display:"grid", gap:12 }}>{WATERS.map(w=>(
          <button key={w.id} onClick={()=>setSelType(w.id)} style={{ background:selType===w.id?w.bg:"#fff", border:`2px solid ${selType===w.id?w.color:C.border}`, borderRadius:18, padding:"22px 24px", cursor:"pointer", textAlign:"left", display:"flex", alignItems:"center", gap:18, transform:selType===w.id?"translateY(-2px)":"none", boxShadow:selType===w.id?`0 8px 24px ${w.color}22`:"0 1px 4px #0000000a", transition:"all 0.2s" }}>
            <WaterDrop color={w.dropColor} size={46}/>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:800, fontSize:17, color:C.navy }}>{w.name} Water</div>
              <div style={{ fontSize:11, color:w.color, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", margin:"3px 0 7px" }}>{w.tagline}</div>
              <div style={{ fontSize:13, color:C.muted, lineHeight:1.5 }}>{w.desc}</div>
            </div>
            {selType===w.id&&<div style={{ width:22, height:22, borderRadius:"50%", background:w.color, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}><svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M2 5.5l2.5 2.5L9.5 3" stroke="white" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></div>}
          </button>
        ))}</div>}

        {step===1&&water&&<div>
          <div style={{ display:"grid", gap:11, marginBottom:24 }}>
            {water.sizes.map(s=>(
              <button key={s.label} onClick={()=>setSelSize(s.label)} style={{ background:selSize===s.label?water.bg:"#fff", border:`2px solid ${selSize===s.label?water.color:C.border}`, borderRadius:15, padding:"18px 22px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center", transition:"all 0.2s" }}>
                <div style={{ textAlign:"left" }}><div style={{ fontWeight:800, fontSize:17, color:C.navy }}>{s.label}</div><div style={{ fontSize:11, color:C.muted }}>per container</div></div>
                <div style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:22, color:water.color }}>₱{s.price}</div>
              </button>
            ))}
          </div>
          {selSize&&<div style={{ background:"#fff", border:`1px solid ${C.border}`, borderRadius:15, padding:"20px 22px" }}>
            <p style={{ fontSize:13, color:C.muted, margin:"0 0 14px", fontWeight:600 }}>Quantity</p>
            <div style={{ display:"flex", alignItems:"center", gap:18 }}>
              <button onClick={()=>setQty(q=>Math.max(1,q-1))} style={{ width:42, height:42, borderRadius:11, border:`1.5px solid ${C.border}`, background:"#fff", fontSize:20, cursor:"pointer", color:C.muted }}>−</button>
              <span style={{ fontFamily:"'Sora',sans-serif", fontSize:24, fontWeight:800, color:C.navy, minWidth:30, textAlign:"center" }}>{qty}</span>
              <button onClick={()=>setQty(q=>q+1)} style={{ width:42, height:42, borderRadius:11, border:`1.5px solid ${C.border}`, background:"#fff", fontSize:20, cursor:"pointer", color:C.muted }}>+</button>
              <div style={{ marginLeft:"auto", fontFamily:"'Sora',sans-serif", fontSize:22, fontWeight:800, color:C.navy }}>₱{(size?.price*qty).toLocaleString()}</div>
            </div>
          </div>}
        </div>}

        {step===2&&<div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <Input label="Delivery Address" placeholder="House no., Street, Barangay" value={address} onChange={e=>setAddress(e.target.value)} required/>
          <div>
            <label style={{ fontSize:13, fontWeight:600, color:"#475569", display:"block", marginBottom:8 }}>Delivery Time <span style={{color:C.sky}}>*</span></label>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:11 }}>
              {[["today","Today"],["tomorrow","Tomorrow"]].map(([v,l])=>(
                <button key={v} onClick={()=>setDelivery(v)} style={{ padding:"13px", borderRadius:13, border:`2px solid ${delivery===v?C.navy:C.border}`, background:delivery===v?C.navy:"#fff", color:delivery===v?"#fff":C.muted, fontFamily:"'Sora',sans-serif", fontWeight:700, fontSize:14, cursor:"pointer", transition:"all 0.2s" }}>{l}</button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ fontSize:13, fontWeight:600, color:"#475569", display:"block", marginBottom:8 }}>Notes <span style={{ fontWeight:400, color:C.muted }}>(optional)</span></label>
            <textarea placeholder="e.g. Leave at gate…" value={notes} onChange={e=>setNotes(e.target.value)} rows={3} style={{ width:"100%", padding:"12px 16px", borderRadius:11, border:`1.5px solid ${C.border}`, fontSize:14, color:C.navy, resize:"none", boxSizing:"border-box", fontFamily:"'DM Sans',sans-serif" }}/>
          </div>
        </div>}

        {step===3&&water&&size&&<div>
          <div style={{ background:"#fff", border:`1px solid ${C.border}`, borderRadius:20, overflow:"hidden" }}>
            <div style={{ background:water.bg, padding:"26px 28px", borderBottom:`1px solid ${water.accent}`, display:"flex", alignItems:"center", gap:16 }}>
              <WaterDrop color={water.dropColor} size={50}/>
              <div><div style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:19, color:C.navy }}>{water.name} Water</div><div style={{ fontSize:11, color:water.color, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em" }}>{water.tagline}</div></div>
            </div>
            {[["Size",selSize],["Quantity",`${qty} container${qty>1?"s":""}`],["Delivery",delivery==="today"?"Today":"Tomorrow"],["Address",address],...(notes?[["Notes",notes]]:[])].map(([k,v])=>(
              <div key={k} style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"14px 28px", borderBottom:`1px solid #f1f5f9` }}>
                <span style={{ fontSize:13, color:C.muted }}>{k}</span>
                <span style={{ fontSize:13, color:C.navy, fontWeight:600, maxWidth:"55%", textAlign:"right" }}>{v}</span>
              </div>
            ))}
            <div style={{ display:"flex", justifyContent:"space-between", padding:"18px 28px", background:C.offWhite }}>
              <span style={{ fontFamily:"'Sora',sans-serif", fontSize:16, fontWeight:800, color:C.navy }}>Total</span>
              <span style={{ fontFamily:"'Sora',sans-serif", fontSize:24, fontWeight:800, color:C.navy }}>₱{total.toLocaleString()}</span>
            </div>
          </div>
        </div>}

        <div style={{ display:"flex", justifyContent:"space-between", marginTop:28, gap:12 }}>
          {step>0?<Btn variant="outline" onClick={()=>setStep(s=>s-1)} style={{ padding:"13px 24px" }}>← Back</Btn>:<div/>}
          <Btn variant={canNext[step]?"dark":"outline"} onClick={()=>canNext[step]&&(step<3?setStep(s=>s+1):placeOrder())} disabled={!canNext[step]||loading} style={{ padding:"13px 30px", flex:step===0?1:"none" }}>
            {loading?"Placing order…":step===3?"Place Order →":"Continue →"}
          </Btn>
        </div>
      </div>
    </div>
  );
};

/* ─── ADMIN DASHBOARD ──────────────────────────────────────────────── */
const Admin = () => {
  const [tab, setTab] = useState("overview");
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const [o, u] = await Promise.all([DB.getOrders(), DB.getUsers()]);
    setOrders(o.sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)));
    setUsers(u.sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id, status) => {
    await DB.updateOrderStatus(id, status);
    await load();
    if (selectedOrder?.id === id) setSelectedOrder(o => ({...o, status}));
  };

  const filteredOrders = orders.filter(o => {
    if (filterStatus !== "all" && o.status !== filterStatus) return false;
    if (search && !`${o.userName} ${o.waterName} ${o.userEmail}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // Stats
  const totalRevenue = orders.filter(o=>o.status!=="cancelled").reduce((s,o)=>s+o.total,0);
  const pending = orders.filter(o=>o.status==="pending").length;
  const delivered = orders.filter(o=>o.status==="delivered").length;

  const tabs = [
    { id:"overview", label:"Overview", icon:"📊" },
    { id:"orders",   label:`Orders (${orders.length})`, icon:"📦" },
    { id:"users",    label:`Customers (${users.length})`, icon:"👥" },
  ];

  const fmt = iso => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-PH", { month:"short", day:"numeric", year:"numeric" }) + " " + d.toLocaleTimeString("en-PH", { hour:"2-digit", minute:"2-digit" });
  };

  return (
    <div style={{ paddingTop:62, minHeight:"100vh", background:C.offWhite, fontFamily:"'Sora',sans-serif" }}>
      {/* Admin header */}
      <div style={{ background:`linear-gradient(135deg,${C.navy},#0f2744)`, padding:"44px 32px 0" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:28 }}>
            <div style={{ width:40, height:40, borderRadius:12, background:"linear-gradient(135deg,#f59e0b,#ef4444)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>⚡</div>
            <div>
              <h1 style={{ fontSize:22, fontWeight:800, color:"#fff", letterSpacing:"-0.02em" }}>Admin Dashboard</h1>
              <p style={{ fontSize:12, color:"rgba(255,255,255,0.45)", marginTop:2 }}>Manage orders, customers & analytics</p>
            </div>
          </div>
          {/* Tabs */}
          <div style={{ display:"flex", gap:4 }}>
            {tabs.map(t => (
              <button key={t.id} onClick={()=>setTab(t.id)} style={{ padding:"11px 20px", background:tab===t.id?"rgba(255,255,255,0.12)":"transparent", border:"none", borderRadius:"10px 10px 0 0", color:tab===t.id?"#fff":"rgba(255,255,255,0.5)", fontSize:13, fontWeight:tab===t.id?700:500, cursor:"pointer", transition:"all 0.2s", fontFamily:"'Sora',sans-serif" }}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth:1100, margin:"0 auto", padding:"32px 24px" }}>
        {loading ? <Spinner/> : <>

          {/* OVERVIEW TAB */}
          {tab==="overview" && <>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:18, marginBottom:32 }}>
              {[
                { label:"Total Revenue", value:`₱${totalRevenue.toLocaleString()}`, icon:"💰", color:"#f59e0b", bg:"#fffbeb" },
                { label:"Total Orders",  value:orders.length, icon:"📦", color:C.sky, bg:"#f0f9ff" },
                { label:"Pending",       value:pending, icon:"⏳", color:"#f59e0b", bg:"#fffbeb" },
                { label:"Delivered",     value:delivered, icon:"✅", color:C.green, bg:"#f0fdf4" },
                { label:"Customers",     value:users.length, icon:"👥", color:C.purple, bg:"#faf5ff" },
              ].map(s=>(
                <div key={s.label} style={{ background:"#fff", borderRadius:18, padding:"26px 24px", border:`1px solid ${C.border}` }}>
                  <div style={{ width:42, height:42, borderRadius:12, background:s.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, marginBottom:14 }}>{s.icon}</div>
                  <div style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:26, color:C.navy }}>{s.value}</div>
                  <div style={{ fontSize:13, color:C.muted, marginTop:4 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Water type breakdown */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, marginBottom:32 }}>
              <div style={{ background:"#fff", borderRadius:18, padding:"26px 24px", border:`1px solid ${C.border}` }}>
                <div style={{ fontWeight:700, fontSize:14, color:C.navy, marginBottom:18 }}>Orders by Water Type</div>
                {WATERS.map(w => {
                  const count = orders.filter(o=>o.waterType===w.id&&o.status!=="cancelled").length;
                  const pct = orders.length ? Math.round((count/orders.length)*100) : 0;
                  return (
                    <div key={w.id} style={{ marginBottom:14 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6, fontSize:13 }}>
                        <span style={{ color:C.navy, fontWeight:600 }}>{w.name}</span>
                        <span style={{ color:C.muted }}>{count} orders · {pct}%</span>
                      </div>
                      <div style={{ height:7, borderRadius:4, background:C.border, overflow:"hidden" }}>
                        <div style={{ height:"100%", width:`${pct}%`, background:w.color, borderRadius:4, transition:"width 0.6s" }}/>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ background:"#fff", borderRadius:18, padding:"26px 24px", border:`1px solid ${C.border}` }}>
                <div style={{ fontWeight:700, fontSize:14, color:C.navy, marginBottom:18 }}>Order Status Breakdown</div>
                {Object.entries(STATUS_META).map(([key,m]) => {
                  const count = orders.filter(o=>o.status===key).length;
                  const pct = orders.length ? Math.round((count/orders.length)*100) : 0;
                  return (
                    <div key={key} style={{ display:"flex", alignItems:"center", gap:12, marginBottom:13 }}>
                      <StatusBadge status={key}/>
                      <div style={{ flex:1, height:7, borderRadius:4, background:C.border, overflow:"hidden" }}>
                        <div style={{ height:"100%", width:`${pct}%`, background:m.color, borderRadius:4 }}/>
                      </div>
                      <span style={{ fontSize:13, color:C.muted, minWidth:24, textAlign:"right" }}>{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent orders */}
            <div style={{ background:"#fff", borderRadius:18, border:`1px solid ${C.border}`, overflow:"hidden" }}>
              <div style={{ padding:"20px 24px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ fontWeight:700, fontSize:14, color:C.navy }}>Recent Orders</div>
                <Btn variant="ghost" onClick={()=>setTab("orders")} style={{ fontSize:12, padding:"6px 12px" }}>View All →</Btn>
              </div>
              {orders.slice(0,5).map(o=>(
                <div key={o.id} className="row-hover" onClick={()=>{setSelectedOrder(o);setTab("orders");}} style={{ display:"flex", alignItems:"center", gap:16, padding:"14px 24px", borderBottom:`1px solid #f8fafc`, cursor:"pointer", transition:"background 0.15s" }}>
                  <div style={{ width:34, height:34, borderRadius:"50%", background:WATERS.find(w=>w.id===o.waterType)?.bg||C.offWhite, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <WaterDrop color={WATERS.find(w=>w.id===o.waterType)?.dropColor||C.sky} size={22}/>
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:700, fontSize:13, color:C.navy }}>{o.userName}</div>
                    <div style={{ fontSize:12, color:C.muted }}>{o.waterName} · {o.size} × {o.qty}</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontWeight:700, fontSize:14, color:C.navy }}>₱{o.total}</div>
                    <div style={{ fontSize:11, color:C.muted, marginTop:2 }}>{fmt(o.createdAt).split(" ").slice(0,3).join(" ")}</div>
                  </div>
                  <StatusBadge status={o.status}/>
                </div>
              ))}
            </div>
          </>}

          {/* ORDERS TAB */}
          {tab==="orders" && <>
            <div style={{ display:"flex", gap:12, marginBottom:20, flexWrap:"wrap" }}>
              <input placeholder="Search orders…" value={search} onChange={e=>setSearch(e.target.value)}
                style={{ flex:1, minWidth:200, padding:"10px 16px", borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:14, color:C.navy, fontFamily:"'DM Sans',sans-serif" }}/>
              <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}
                style={{ padding:"10px 16px", borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:13, color:C.navy, fontFamily:"'DM Sans',sans-serif", background:"#fff" }}>
                <option value="all">All Statuses</option>
                {Object.entries(STATUS_META).map(([k,m])=><option key={k} value={k}>{m.label}</option>)}
              </select>
            </div>
            <div style={{ background:"#fff", borderRadius:18, border:`1px solid ${C.border}`, overflow:"hidden" }}>
              <div style={{ display:"grid", gridTemplateColumns:"50px 1fr 140px 80px 100px 90px 130px", padding:"12px 20px", borderBottom:`1px solid ${C.border}`, background:C.offWhite }}>
                {["#","Customer","Water","Qty","Total","Status","Date"].map(h=><span key={h} style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:"0.05em" }}>{h}</span>)}
              </div>
              {filteredOrders.length===0 && <div style={{ padding:40, textAlign:"center", color:C.muted, fontSize:14 }}>No orders found</div>}
              {filteredOrders.map(o=>(
                <div key={o.id} className="row-hover" onClick={()=>setSelectedOrder(selectedOrder?.id===o.id?null:o)} style={{ display:"grid", gridTemplateColumns:"50px 1fr 140px 80px 100px 90px 130px", padding:"14px 20px", borderBottom:`1px solid #f8fafc`, cursor:"pointer", transition:"background 0.15s", background:selectedOrder?.id===o.id?C.skyLight:"#fff" }}>
                  <span style={{ fontSize:13, fontWeight:700, color:C.muted }}>#{o.id}</span>
                  <div>
                    <div style={{ fontSize:13, fontWeight:700, color:C.navy }}>{o.userName}</div>
                    <div style={{ fontSize:11, color:C.muted }}>{o.userEmail}</div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                    <WaterDrop color={WATERS.find(w=>w.id===o.waterType)?.dropColor||C.sky} size={20}/>
                    <span style={{ fontSize:13, color:C.navy }}>{o.waterName}</span>
                  </div>
                  <span style={{ fontSize:13, color:C.navy }}>{o.qty}× {o.size.split(" ")[0]}</span>
                  <span style={{ fontSize:13, fontWeight:700, color:C.navy }}>₱{o.total}</span>
                  <StatusBadge status={o.status}/>
                  <span style={{ fontSize:11, color:C.muted }}>{fmt(o.createdAt).split(",")[0]}</span>
                </div>
              ))}
            </div>

            {/* Order detail panel */}
            {selectedOrder && (
              <div style={{ marginTop:20, background:"#fff", borderRadius:18, border:`1px solid ${C.border}`, overflow:"hidden" }}>
                <div style={{ padding:"20px 24px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ fontWeight:800, fontSize:16, color:C.navy }}>Order #{selectedOrder.id} — {selectedOrder.userName}</div>
                  <button onClick={()=>setSelectedOrder(null)} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:C.muted }}>×</button>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:0 }}>
                  <div style={{ padding:"22px 24px", borderRight:`1px solid ${C.border}` }}>
                    <div style={{ fontSize:12, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:14 }}>Order Details</div>
                    {[["Water",selectedOrder.waterName],["Size",selectedOrder.size],["Quantity",`${selectedOrder.qty} container(s)`],["Total",`₱${selectedOrder.total}`],["Delivery",selectedOrder.delivery==="today"?"Today":"Tomorrow"],["Address",selectedOrder.address],...(selectedOrder.notes?[["Notes",selectedOrder.notes]]:[])].map(([k,v])=>(
                      <div key={k} style={{ display:"flex", gap:12, marginBottom:10, fontSize:13 }}>
                        <span style={{ color:C.muted, minWidth:70 }}>{k}</span>
                        <span style={{ color:C.navy, fontWeight:600 }}>{v}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ padding:"22px 24px" }}>
                    <div style={{ fontSize:12, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:14 }}>Update Status</div>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                      {Object.entries(STATUS_META).map(([key,m])=>(
                        <button key={key} onClick={()=>updateStatus(selectedOrder.id,key)}
                          style={{ padding:"11px 14px", borderRadius:11, border:`2px solid ${selectedOrder.status===key?m.color:C.border}`, background:selectedOrder.status===key?m.bg:"#fff", color:selectedOrder.status===key?m.color:C.muted, fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"'Sora',sans-serif", transition:"all 0.2s" }}>
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <div style={{ marginTop:18, padding:"14px", background:C.offWhite, borderRadius:11, fontSize:12, color:C.muted }}>
                      <div><strong style={{color:C.navy}}>Customer:</strong> {selectedOrder.userName}</div>
                      <div style={{marginTop:4}}><strong style={{color:C.navy}}>Email:</strong> {selectedOrder.userEmail}</div>
                      <div style={{marginTop:4}}><strong style={{color:C.navy}}>Placed:</strong> {fmt(selectedOrder.createdAt)}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>}

          {/* CUSTOMERS TAB */}
          {tab==="users" && <>
            <div style={{ background:"#fff", borderRadius:18, border:`1px solid ${C.border}`, overflow:"hidden" }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 160px 1fr 100px 80px", padding:"12px 20px", borderBottom:`1px solid ${C.border}`, background:C.offWhite }}>
                {["Customer","Phone","Address","Joined","Orders"].map(h=><span key={h} style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:"0.05em" }}>{h}</span>)}
              </div>
              {users.length===0 && <div style={{ padding:40, textAlign:"center", color:C.muted, fontSize:14 }}>No customers yet</div>}
              {users.map(u=>{
                const uOrders = orders.filter(o=>o.userId===u.id);
                return (
                  <div key={u.id} className="row-hover" style={{ display:"grid", gridTemplateColumns:"1fr 160px 1fr 100px 80px", padding:"14px 20px", borderBottom:`1px solid #f8fafc`, transition:"background 0.15s" }}>
                    <div>
                      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                        <div style={{ width:32, height:32, borderRadius:"50%", background:C.sky, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Sora',sans-serif", fontWeight:700, fontSize:13, color:C.navy, flexShrink:0 }}>{u.name[0].toUpperCase()}</div>
                        <div>
                          <div style={{ fontSize:13, fontWeight:700, color:C.navy }}>{u.name}</div>
                          <div style={{ fontSize:11, color:C.muted }}>{u.email}</div>
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize:13, color:C.navy, alignSelf:"center" }}>{u.phone}</span>
                    <span style={{ fontSize:12, color:C.muted, alignSelf:"center", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{u.address}</span>
                    <span style={{ fontSize:12, color:C.muted, alignSelf:"center" }}>{fmt(u.createdAt).split(",")[0]}</span>
                    <div style={{ alignSelf:"center" }}>
                      <span style={{ display:"inline-block", padding:"4px 10px", borderRadius:100, background:`${C.sky}18`, color:C.sky, fontSize:12, fontWeight:700 }}>{uOrders.length}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>}
        </>}
      </div>
    </div>
  );
};

/* ─── APP ROOT ─────────────────────────────────────────────────────── */
export default function App() {
  const [page, setPage] = useState("landing");
  const [user, setUser] = useState(null);
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => { DB.seedIfEmpty().then(() => setDbReady(true)); }, []);

  const nav = p => { window.scrollTo(0,0); setPage(p); };
  const handleRegister = u => { setUser(u); nav("order"); };
  const handleLogin    = u => { setUser(u); nav(u.isAdmin ? "admin" : "order"); };
  const handleLogout   = () => { setUser(null); nav("landing"); };

  if (!dbReady) return (
    <div style={{ minHeight:"100vh", background:C.navy, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:16 }}>
      <GlobalStyles/>
      <WaterDrop color={C.sky} size={52}/>
      <div style={{ fontFamily:"'Sora',sans-serif", fontSize:18, fontWeight:700, color:"#fff" }}>Loading AquaStation…</div>
      <div style={{ width:36, height:36, border:`3px solid rgba(56,189,248,0.25)`, borderTopColor:C.sky, borderRadius:"50%", animation:"spin 0.7s linear infinite" }}/>
    </div>
  );

  return (
    <div>
      <GlobalStyles/>
      <Nav page={page} setPage={nav} user={user} onLogout={handleLogout}/>
      {page==="landing"  && <Landing setPage={nav}/>}
      {page==="home"     && <Home setPage={nav} user={user}/>}
      {page==="register" && <Register setPage={nav} onRegister={handleRegister}/>}
      {page==="login"    && <Login setPage={nav} onLogin={handleLogin}/>}
      {page==="order"    && (user && !user.isAdmin ? <Order user={user} onOrderPlaced={()=>{}}/> : <Register setPage={nav} onRegister={handleRegister}/>)}
      {page==="admin"    && (user?.isAdmin ? <Admin/> : <Login setPage={nav} onLogin={handleLogin}/>)}
    </div>
  );
}