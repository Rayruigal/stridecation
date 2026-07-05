import React, { useState, useMemo, useEffect } from "react";

/* ============================================================
   STRIDECATION v2 — "dream like a traveler, plan like an athlete"
   Two registers:
   · Travel register — Fraunces serif, warm sand, illustrated scenes
   · Athlete register — Barlow Condensed caps, asphalt, data-dense
   Signal orange is reserved for URGENCY ONLY. Brand/CTA is pine.
   ============================================================ */

const T = {
  sand: "#F3EFE7",
  paper: "#FFFDF9",
  asphalt: "#1E2124",
  ink2: "#3C4043",
  muted: "#5D6158",
  line: "#E4DED0",
  pine: "#1C5B48",
  pineSoft: "#E3EDE7",
  signal: "#E8430F",
  signalSoft: "#FCEAE2",
  blue: "#2547F4",
  blueSoft: "#E9EDFE",
  green: "#1E9E63",
  amber: "#C07C04",
  amberSoft: "#F8EFDA",
};

/* ---------- race data ---------- */

const RACES = [
  {
    id: "BER", name: "Berlin Marathon", city: "Berlin", country: "Germany", region: "Europe",
    date: "2026-09-27", month: "Sep",
    blurb: "The fastest major on earth — flat, roaring, and finishing through the Brandenburg Gate.",
    priceTiers: [
      { label: "Lottery entry", price: 89, status: "closed" },
      { label: "Charity bib", price: 350, status: "open" },
    ],
    currentPrice: 350, tripEst: 890, fill: 100, regStatus: "lottery-closed",
    tags: ["Major", "Flat", "PB course"],
    docs: ["Passport / ID", "Medical self-declaration", "Charity pledge (if charity bib)"],
    runnersGoing: 1240, alert: "Charity bibs 92% claimed",
    weather: "12–18°C · cool start", elevGain: 45,
    profile: [22, 21, 23, 20, 22, 21, 23, 20, 21, 22, 20, 21],
    stay: "Prenzlauer Berg · from €95/night",
  },
  {
    id: "VAL", name: "Valencia Marathon", city: "Valencia", country: "Spain", region: "Europe",
    date: "2026-12-06", month: "Dec",
    blurb: "A PB factory by the Mediterranean: flat streets, December sun, paella recovery.",
    priceTiers: [
      { label: "Tier 1", price: 75, status: "sold" },
      { label: "Tier 2", price: 95, status: "open", deadline: "Jul 31" },
      { label: "Tier 3", price: 120, status: "upcoming" },
    ],
    currentPrice: 95, tripEst: 640, fill: 84, regStatus: "open",
    tags: ["Flat", "Fast", "Sea-level"],
    docs: ["Passport / ID", "No medical cert required"],
    runnersGoing: 876, alert: "Price rises to €120 on Aug 1 — 26 days left",
    weather: "10–17°C · crisp & dry", elevGain: 60,
    profile: [20, 22, 21, 23, 20, 22, 21, 20, 22, 21, 20, 21],
    stay: "Ruzafa · from €70/night",
  },
  {
    id: "ZER", name: "Zermatt Ultra Marathon", city: "Zermatt", country: "Switzerland", region: "Europe",
    date: "2026-07-04", month: "Jul",
    blurb: "Run from the valley floor to the foot of the Matterhorn. Brutal, beautiful.",
    priceTiers: [{ label: "Standard", price: 140, status: "open" }],
    currentPrice: 140, tripEst: 780, fill: 61, regStatus: "open",
    tags: ["Mountain", "Scenic", "+2000m"],
    docs: ["ID", "Medical certificate (< 12 months)", "Trail experience declaration"],
    runnersGoing: 214, alert: null,
    weather: "6–20°C · alpine swings", elevGain: 2100,
    profile: [10, 16, 28, 44, 40, 58, 72, 90, 70, 84, 96, 62],
    stay: "Zermatt village · from €140/night",
  },
  {
    id: "CHI", name: "Chicago Marathon", city: "Chicago", country: "USA", region: "North America",
    date: "2026-10-11", month: "Oct",
    blurb: "Skyscraper canyons, deafening crowds, and deep-dish carb loading.",
    priceTiers: [
      { label: "Lottery entry", price: 230, status: "open", deadline: "Jul 16" },
      { label: "Time qualifier", price: 230, status: "open" },
    ],
    currentPrice: 230, tripEst: 1450, fill: 72, regStatus: "lottery-open",
    tags: ["Major", "Flat", "Loud crowds"],
    docs: ["Passport + US ESTA/visa", "Qualifying result (if TQ)", "Travel insurance recommended"],
    runnersGoing: 932, alert: "Lottery closes Jul 16 — 11 days left",
    weather: "8–16°C · windy", elevGain: 70,
    profile: [21, 20, 22, 21, 23, 20, 22, 21, 20, 22, 21, 20],
    stay: "The Loop · from $160/night",
  },
  {
    id: "TOK", name: "Tokyo Marathon", city: "Tokyo", country: "Japan", region: "Asia",
    date: "2027-03-07", month: "Mar",
    blurb: "Neon, temples, and the politest 42 kilometres on the calendar.",
    priceTiers: [{ label: "Lottery entry", price: 130, status: "upcoming", deadline: "Aug 2026" }],
    currentPrice: 130, tripEst: 1600, fill: 0, regStatus: "opens-soon",
    tags: ["Major", "Urban", "Hard to enter"],
    docs: ["Passport", "Japan entry requirements", "Medical self-check"],
    runnersGoing: 388, alert: "Lottery expected to open Aug 2026",
    weather: "5–13°C · cool", elevGain: 90,
    profile: [30, 26, 24, 22, 21, 20, 21, 20, 22, 21, 20, 20],
    stay: "Shinjuku · from ¥14,000/night",
  },
  {
    id: "CPT", name: "Cape Town Marathon", city: "Cape Town", country: "South Africa", region: "Africa",
    date: "2026-10-18", month: "Oct",
    blurb: "Two oceans, one mountain, and Africa's fastest-growing major-in-waiting.",
    priceTiers: [
      { label: "Early bird", price: 55, status: "sold" },
      { label: "Standard", price: 70, status: "open" },
    ],
    currentPrice: 70, tripEst: 1150, fill: 47, regStatus: "open",
    tags: ["Scenic", "Coastal", "Value"],
    docs: ["Passport", "No medical cert required"],
    runnersGoing: 156, alert: null,
    weather: "13–21°C · coastal breeze", elevGain: 320,
    profile: [20, 34, 30, 44, 38, 50, 42, 54, 40, 48, 34, 30],
    stay: "V&A Waterfront · from €80/night",
  },
  {
    id: "AMS", name: "Amsterdam Marathon", city: "Amsterdam", country: "Netherlands", region: "Europe",
    date: "2026-10-18", month: "Oct",
    blurb: "Canal-side kilometres and a finish inside the 1928 Olympic stadium.",
    priceTiers: [
      { label: "Tier 1", price: 80, status: "sold" },
      { label: "Tier 2", price: 100, status: "open", deadline: "Sep 1" },
    ],
    currentPrice: 100, tripEst: 520, fill: 91, regStatus: "filling-fast",
    tags: ["Flat", "Fast", "Stadium finish"],
    docs: ["ID", "No medical cert required"],
    runnersGoing: 511, alert: "91% full — likely sells out in ~3 weeks",
    weather: "9–15°C · chance of rain", elevGain: 30,
    profile: [20, 21, 20, 22, 21, 20, 21, 22, 20, 21, 20, 21],
    stay: "De Pijp · from €120/night",
  },
  {
    id: "QNS", name: "Queenstown Marathon", city: "Queenstown", country: "New Zealand", region: "Oceania",
    date: "2026-11-21", month: "Nov",
    blurb: "Lakes, peaks, and trails — a race that doubles as a honeymoon.",
    priceTiers: [{ label: "Standard", price: 115, status: "open" }],
    currentPrice: 115, tripEst: 2300, fill: 38, regStatus: "open",
    tags: ["Scenic", "Trail-ish", "Lake views"],
    docs: ["Passport + NZeTA", "No medical cert required"],
    runnersGoing: 97, alert: null,
    weather: "8–17°C · spring sun", elevGain: 240,
    profile: [30, 40, 34, 54, 44, 60, 50, 64, 54, 58, 44, 38],
    stay: "Lake Esplanade · from NZ$150/night",
  },
];

const REGIONS = ["All", "Europe", "North America", "Asia", "Africa", "Oceania"];
const MONTHS = ["Any month", "Jul", "Sep", "Oct", "Nov", "Dec", "Mar"];

const ALERTS = [
  { raceId: "CHI", kind: "deadline", when: "2h ago", text: "Chicago lottery closes in 11 days (Jul 16). You haven't entered yet.", action: "Enter lottery" },
  { raceId: "VAL", kind: "price", when: "Yesterday", text: "Valencia moves to Tier 3 (€95 → €120) on Aug 1.", action: "Lock in Tier 2 · €95" },
  { raceId: "AMS", kind: "capacity", when: "2d ago", text: "Amsterdam hit 91% capacity — selling ~450 bibs/week. Projected sellout: late July.", action: "Register now · €100" },
  { raceId: "BER", kind: "capacity", when: "4d ago", text: "Berlin charity bibs 92% claimed. Last realistic route in for 2026.", action: "View charity bibs" },
  { raceId: "TOK", kind: "deadline", when: "1w ago", text: "Tokyo 2027 lottery window announced: opens Aug 2026.", action: "Remind me" },
];

const COMMUNITY = [
  { id: 1, race: "Valencia Marathon", raceId: "VAL", user: "Anja K.", avatarBg: "#2547F4",
    text: "Booked Valencia! Sub-3:30 attempt. Anyone want to share an apartment near Ciudad de las Artes? Have 2 spots.",
    replies: 14, going: 12, when: "3h ago" },
  { id: 2, race: "Zermatt Ultra Marathon", raceId: "ZER", user: "Marco B.", avatarBg: "#1C5B48",
    text: "Doing a recce of the final climb next weekend (Jul 11–12). Meeting at Sunnegga station 8am if anyone wants to join.",
    replies: 6, going: 5, when: "8h ago" },
  { id: 3, race: "Chicago Marathon", raceId: "CHI", user: "Priya S.", avatarBg: "#C07C04",
    text: "Got in via time qualifier! Planning 5 days: race + architecture tour + deep dish recovery. Itinerary in thread.",
    replies: 22, going: 9, when: "1d ago" },
  { id: 4, race: "Valencia Marathon", raceId: "VAL", user: "Tomas R.", avatarBg: "#E8430F",
    text: "Valencia crew: shakeout run Saturday before the race, Turia gardens, 8am, easy 5k + coffee after. All paces.",
    replies: 9, going: 18, when: "2d ago" },
];

const TRAINING_WEEK = [
  { day: "Mon", session: "Rest / mobility", done: true },
  { day: "Tue", session: "8 km easy + strides", done: true },
  { day: "Wed", session: "6 × 800m @ 5K pace", done: true },
  { day: "Thu", session: "Rest", done: false, today: true },
  { day: "Fri", session: "10 km steady", done: false },
  { day: "Sat", session: "Parkrun + easy", done: false },
  { day: "Sun", session: "Long run 26 km", done: false },
];

/* ---------- illustrated destination scenes (SVG, per race) ---------- */

const SCENES = {
  BER: { sky: ["#F5C983", "#E08657"], shapes: [
    { t: "p", f: "#55606B", pts: "0,140 0,105 30,105 30,90 55,90 55,110 90,110 90,95 120,95 120,140" },
    { t: "r", f: "#55606B", x: 198, y: 55, w: 5, h: 85 },
    { t: "c", f: "#55606B", cx: 200.5, cy: 52, r: 11 },
    { t: "p", f: "#55606B", pts: "250,140 250,100 280,100 280,85 310,85 310,105 350,105 350,92 400,92 400,140" },
  ]},
  VAL: { sky: ["#FFD9A0", "#FF9E6B"], shapes: [
    { t: "c", f: "#FFF3D6", cx: 300, cy: 52, r: 22 },
    { t: "r", f: "#2E7E8F", x: 0, y: 96, w: 400, h: 44 },
    { t: "p", f: "#D9A96B", pts: "0,140 0,126 400,132 400,140" },
    { t: "p", f: "#6B5B4E", pts: "20,96 20,70 40,70 40,58 60,58 60,80 85,80 85,96" },
  ]},
  ZER: { sky: ["#A8C3E8", "#EAD9C4"], shapes: [
    { t: "p", f: "#4A6076", pts: "0,140 60,72 90,96 150,38 176,80 192,64 240,110 300,74 340,100 400,86 400,140" },
    { t: "p", f: "#F2F5F8", pts: "138,54 150,38 164,58 150,52" },
    { t: "p", f: "#33475C", pts: "0,140 80,106 160,126 260,100 400,120 400,140" },
  ]},
  CHI: { sky: ["#C7D8EC", "#EBD9C8"], shapes: [
    { t: "p", f: "#4C5866", pts: "30,140 30,62 46,62 46,84 64,84 64,44 82,44 82,92 102,92 102,56 130,56 130,140" },
    { t: "p", f: "#66727F", pts: "230,140 230,78 252,78 252,58 274,58 274,96 300,96 300,70 330,70 330,140" },
    { t: "r", f: "#3E6E86", x: 0, y: 122, w: 400, h: 18 },
  ]},
  TOK: { sky: ["#F6C5C0", "#FDEDE4"], shapes: [
    { t: "c", f: "#E64545", cx: 88, cy: 44, r: 16 },
    { t: "p", f: "#6B7B99", pts: "118,140 200,48 284,140" },
    { t: "p", f: "#F6F1EC", pts: "180,72 200,48 222,72 200,66" },
    { t: "p", f: "#4E5A70", pts: "0,140 0,118 30,118 30,108 60,108 60,122 100,122 100,140" },
  ]},
  CPT: { sky: ["#FFD9A8", "#FF9A62"], shapes: [
    { t: "p", f: "#5A4A63", pts: "50,140 100,70 130,62 250,62 280,72 336,140" },
    { t: "p", f: "#37556B", pts: "0,140 0,128 400,118 400,140" },
  ]},
  AMS: { sky: ["#D7E4EE", "#F2E9DC"], shapes: [
    { t: "p", f: "#7A5C48", pts: "40,140 40,74 56,58 72,74 72,140" },
    { t: "p", f: "#58656E", pts: "80,140 80,66 98,50 116,66 116,140" },
    { t: "p", f: "#8A5A50", pts: "124,140 124,80 140,66 156,80 156,140" },
    { t: "p", f: "#4E5A63", pts: "164,140 164,70 182,54 200,70 200,140" },
    { t: "p", f: "#6E5B4A", pts: "208,140 208,78 224,64 240,78 240,140" },
    { t: "r", f: "#4E6E75", x: 0, y: 124, w: 400, h: 16 },
  ]},
  QNS: { sky: ["#BFE0D8", "#EDF3EA"], shapes: [
    { t: "p", f: "#4C6B5E", pts: "0,140 70,58 130,110 200,44 260,104 330,68 400,140" },
    { t: "r", f: "#2E7E8F", x: 0, y: 116, w: 400, h: 24 },
  ]},
};

function Scene({ id, height = 118, children }) {
  const s = SCENES[id];
  return (
    <div style={{ position: "relative", height, overflow: "hidden" }}>
      <svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMax slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}>
        <defs>
          <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={s.sky[0]} />
            <stop offset="100%" stopColor={s.sky[1]} />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="400" height="140" fill={`url(#sky-${id})`} />
        {s.shapes.map((sh, i) =>
          sh.t === "p" ? <polygon key={i} points={sh.pts} fill={sh.f} opacity=".92" /> :
          sh.t === "c" ? <circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} fill={sh.f} /> :
          <rect key={i} x={sh.x} y={sh.y} width={sh.w} height={sh.h} fill={sh.f} opacity=".92" />
        )}
      </svg>
      {children}
    </div>
  );
}

/* ---------- map (stylized world) ---------- */

const COORDS = {
  BER: [52.5, 13.4], VAL: [39.5, -0.4], ZER: [46.0, 7.7], CHI: [41.9, -87.6],
  TOK: [35.7, 139.7], CPT: [-33.9, 18.4], AMS: [52.4, 4.9], QNS: [-45.0, 168.7],
};

const LAND = [
  [[70,-162],[71,-140],[68,-110],[72,-95],[65,-82],[58,-64],[47,-52],[44,-66],[35,-75],[25,-80],[29,-90],[25,-97],[17,-95],[15,-92],[16,-99],[20,-105],[23,-110],[27,-114],[33,-118],[40,-124],[48,-125],[55,-132],[60,-140],[58,-152],[62,-166]],
  [[11,-72],[8,-60],[4,-51],[-3,-40],[-8,-35],[-15,-39],[-23,-41],[-30,-50],[-38,-57],[-47,-66],[-54,-68],[-53,-72],[-46,-74],[-37,-73],[-30,-71],[-18,-70],[-6,-81],[1,-80],[7,-77]],
  [[36,-9],[43,-9],[46,-2],[49,0],[51,4],[54,8],[57,8],[55,12],[60,11],[59,18],[63,20],[66,24],[71,28],[68,42],[73,55],[73,80],[76,105],[72,130],[70,160],[66,171],[62,163],[59,152],[54,137],[43,132],[38,122],[30,121],[22,110],[16,108],[9,105],[13,100],[16,95],[22,89],[16,82],[8,77],[16,73],[22,68],[25,62],[26,57],[24,52],[29,48],[30,34],[36,36],[36,30],[38,26],[40,20],[38,16],[40,10],[36,0]],
  [[33,-7],[37,10],[33,12],[31,20],[31,32],[27,34],[15,39],[11,43],[12,51],[2,46],[-4,41],[-15,40],[-20,35],[-26,33],[-30,31],[-34,26],[-35,20],[-33,18],[-28,16],[-22,14],[-17,12],[-8,13],[-5,9],[4,9],[6,3],[5,-4],[4,-8],[9,-13],[12,-17],[15,-17],[21,-17],[28,-13]],
  [[-11,132],[-12,136],[-15,141],[-11,142],[-16,146],[-20,149],[-25,153],[-32,153],[-37,150],[-39,146],[-35,138],[-32,134],[-33,124],[-34,115],[-30,115],[-22,114],[-18,122],[-14,126]],
  [[83,-33],[81,-15],[76,-20],[70,-22],[65,-40],[60,-43],[65,-53],[70,-54],[76,-61],[78,-68],[82,-60]],
  [[58,-5],[57,-2],[53,0],[51,1],[50,-5],[53,-4],[55,-6]],
  [[45,142],[43,145],[42,140],[38,141],[35,140],[33,135],[31,131],[34,131],[37,137],[41,140],[43,140]],
  [[-34,173],[-38,178],[-41,175],[-42,174],[-46,170],[-46,167],[-42,172],[-40,172],[-37,174]],
  [[-12,49],[-16,50],[-25,47],[-25,44],[-19,44]],
];

const proj = ([lat, lng]) => [(lng + 180) * 2, (90 - lat) * 2];

const REGION_VB = {
  All: [0, 30, 720, 290],
  Europe: [325, 40, 130, 90],
  "North America": [90, 50, 160, 110],
  Asia: [460, 50, 210, 140],
  Africa: [300, 95, 180, 175],
  Oceania: [560, 180, 170, 120],
};

const STATUS_COLOR = {
  "open": T.green, "filling-fast": T.signal, "lottery-open": T.blue,
  "lottery-closed": "#8B8F85", "opens-soon": T.amber,
};

function MapView({ list, region, onOpen }) {
  const [selId, setSelId] = useState(null);
  const vb = REGION_VB[region] || REGION_VB.All;
  const k = vb[2] / 360;
  const sel = list.find((r) => r.id === selId);

  return (
    <div style={{ position: "relative", margin: "0 16px 16px" }}>
      <svg viewBox={vb.join(" ")} preserveAspectRatio="xMidYMid meet"
        style={{ width: "100%", height: 330, background: "#DCE3DC", borderRadius: 16, border: `1px solid ${T.line}`, display: "block" }}
        onClick={() => setSelId(null)}>
        {LAND.map((poly, i) => (
          <polygon key={i} points={poly.map((p) => proj(p).join(",")).join(" ")}
            fill="#F6F3EA" stroke="#C9CCBD" strokeWidth={0.6 * k} />
        ))}
        {list.map((r, i) => {
          const [x, y] = proj(COORDS[r.id]);
          const c = STATUS_COLOR[r.regStatus] || T.green;
          const on = selId === r.id;
          const labelUp = i % 2 === 0;
          return (
            <g key={r.id} style={{ cursor: "pointer" }}
              onClick={(e) => { e.stopPropagation(); setSelId(on ? null : r.id); }}>
              <circle cx={x} cy={y} r={(on ? 9 : 6.5) * k} fill={c} stroke="#fff" strokeWidth={1.8 * k} />
              <text x={x} y={labelUp ? y - 11 * k : y + 18 * k} textAnchor="middle" fontSize={10 * k}
                style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fill: T.asphalt,
                  letterSpacing: ".08em", paintOrder: "stroke", stroke: "#F6F3EA", strokeWidth: 2.5 * k }}>
                {r.id} · €{r.currentPrice}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="legend">
        {[["Open", T.green], ["Filling fast", T.signal], ["Lottery", T.blue], ["Soon", T.amber], ["Closed", "#8B8F85"]].map(([l, c]) => (
          <span key={l} className="legendItem"><span className="dot" style={{ background: c }} />{l}</span>
        ))}
      </div>
      {sel && (
        <div className="mapCard">
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="destName" style={{ fontSize: 18 }}>{sel.name}</div>
            <div className="sub">{fmtDate(sel.date)} · €{sel.currentPrice} entry · {sel.fill}% full</div>
          </div>
          <button className="miniBtn dark" onClick={() => onOpen(sel)}>Open</button>
        </div>
      )}
      {list.length === 0 && (
        <div className="empty" style={{ position: "absolute", inset: "0 0 24px 0", display: "flex", alignItems: "center", justifyContent: "center" }}>
          No races match these filters.
        </div>
      )}
    </div>
  );
}

/* ---------- shared pieces ---------- */

function fmtDate(d) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
function docDeadline(d) {
  const dt = new Date(d + "T00:00:00");
  dt.setDate(dt.getDate() - 30);
  return dt.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function FillTrack({ pct, compact }) {
  const color = pct >= 90 ? T.signal : pct >= 70 ? T.amber : T.green;
  return (
    <div style={{ marginTop: compact ? 6 : 10 }}>
      <div style={{ position: "relative", height: 6, borderRadius: 3, background: T.line }}>
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 3, background: color, transition: "width .5s ease" }} />
        {[25, 50, 75].map((k) => (
          <div key={k} style={{ position: "absolute", left: `${k}%`, top: -2, width: 1, height: 10, background: "#D3CDBE" }} />
        ))}
        <div style={{ position: "absolute", left: `calc(${pct}% - 5px)`, top: -5, width: 10, height: 10,
          borderRadius: "50%", background: color, border: `2px solid ${T.paper}`, boxShadow: "0 1px 3px rgba(0,0,0,.25)" }} />
      </div>
      {!compact && (
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
          <span className="micro data">REGISTRATION</span>
          <span className="micro data" style={{ color, fontWeight: 800 }}>{pct}% FULL</span>
        </div>
      )}
    </div>
  );
}

function StatusChip({ race }) {
  const map = {
    "open": { txt: "OPEN", bg: "#E4F3EC", fg: "#14764A" },
    "filling-fast": { txt: "FILLING FAST", bg: T.signalSoft, fg: T.signal },
    "lottery-open": { txt: "LOTTERY OPEN", bg: T.blueSoft, fg: T.blue },
    "lottery-closed": { txt: "LOTTERY CLOSED", bg: "#EDEBE3", fg: T.muted },
    "opens-soon": { txt: "OPENS SOON", bg: T.amberSoft, fg: T.amber },
  };
  const s = map[race.regStatus] || map.open;
  return <span className="statusChip" style={{ background: s.bg, color: s.fg }}>{s.txt}</span>;
}

function ElevProfile({ race }) {
  const pts = race.profile.map((v, i) => `${(i / (race.profile.length - 1)) * 100},${46 - v * 0.42}`).join(" ");
  return (
    <svg viewBox="0 0 100 48" preserveAspectRatio="none" style={{ width: "100%", height: 48, display: "block" }}>
      <polygon points={`0,48 ${pts} 100,48`} fill={T.pineSoft} />
      <polyline points={pts} fill="none" stroke={T.pine} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ---------- screens ---------- */

function Discover({ onOpen, followed, toggleFollow }) {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("All");
  const [month, setMonth] = useState("Any month");
  const [openOnly, setOpenOnly] = useState(false);
  const [view, setView] = useState("list");

  const list = useMemo(() => RACES.filter((r) => {
    if (region !== "All" && r.region !== region) return false;
    if (month !== "Any month" && r.month !== month) return false;
    if (openOnly && !["open", "lottery-open", "filling-fast"].includes(r.regStatus)) return false;
    if (q && !(r.name + r.city + r.country).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  }).sort((a, b) => a.date.localeCompare(b.date)), [q, region, month, openOnly]);

  return (
    <div>
      <div className="screenHead" style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10 }}>
        <div>
          <div className="eyebrow">WHERE WILL YOU RUN NEXT?</div>
          <h1 className="h1">Discover</h1>
        </div>
        <div className="seg">
          <button className={"segBtn" + (view === "list" ? " on" : "")} onClick={() => setView("list")}>List</button>
          <button className={"segBtn" + (view === "map" ? " on" : "")} onClick={() => setView("map")}>Map</button>
        </div>
      </div>

      <input className="search" placeholder="Search race, city, country…" value={q} onChange={(e) => setQ(e.target.value)} />

      <div className="chipRow">
        {MONTHS.map((m) => (
          <button key={m} onClick={() => setMonth(m)} className={"chip" + (month === m ? " chipOn" : "")}>{m}</button>
        ))}
      </div>
      <div className="chipRow" style={{ paddingTop: 0 }}>
        {REGIONS.map((r) => (
          <button key={r} onClick={() => setRegion(r)} className={"chip" + (region === r ? " chipOn" : "")}>{r}</button>
        ))}
        <button onClick={() => setOpenOnly(!openOnly)} className={"chip" + (openOnly ? " chipOn" : "")}>Open reg only</button>
      </div>

      {view === "map" ? (
        <MapView list={list} region={region} onOpen={onOpen} />
      ) : (
        <div style={{ padding: "0 16px 16px" }}>
          {list.length === 0 && <div className="empty">No races match. Try another month or region.</div>}
          {list.map((r) => {
            const isF = followed.includes(r.id);
            return (
              <div key={r.id} className="destCard" onClick={() => onOpen(r)}>
                <Scene id={r.id}>
                  <div className="sceneOverlay">
                    <div>
                      <div className="destName onScene">{r.name}</div>
                      <div className="sceneSub">{r.city}, {r.country}</div>
                    </div>
                    <button className={"followBtn" + (isF ? " on" : "")}
                      onClick={(e) => { e.stopPropagation(); toggleFollow(r.id); }}>
                      {isF ? "✓ Following" : "+ Follow"}
                    </button>
                  </div>
                </Scene>
                <div className="destBody">
                  <div className="factRow">
                    <div className="fact"><span className="factNum data">{fmtDate(r.date).slice(0, 6)}</span><span className="factLbl">race day</span></div>
                    <div className="fact"><span className="factNum data">€{r.currentPrice}</span><span className="factLbl">entry</span></div>
                    <div className="fact"><span className="factNum data">≈€{r.tripEst.toLocaleString()}</span><span className="factLbl">trip est.*</span></div>
                    <StatusChip race={r} />
                  </div>
                  {r.alert && <div className="alertStrip">⚡ {r.alert}</div>}
                  <FillTrack pct={r.fill} compact />
                </div>
              </div>
            );
          })}
          {list.length > 0 && <div className="footnote">*Entry + flights + 3 nights, from your home airport (LHR in this demo). Set yours in Profile.</div>}
        </div>
      )}
    </div>
  );
}

function EventDetail({ race, onBack, followed, toggleFollow, onCommunity }) {
  const isF = followed.includes(race.id);
  return (
    <div>
      <Scene id={race.id} height={190}>
        <button className="backBtn onScene" onClick={onBack}>← Back</button>
        <div className="heroText">
          <div className="destName onScene" style={{ fontSize: 30, lineHeight: 1.05 }}>{race.name}</div>
          <div className="sceneSub">{race.city}, {race.country} · {fmtDate(race.date)}</div>
        </div>
      </Scene>

      <div style={{ padding: 16 }}>
        <p className="blurb">{race.blurb}</p>

        <button className="peopleRow" onClick={() => onCommunity(race)}>
          <span className="avatarStack">
            {["#2547F4", "#1C5B48", "#C07C04"].map((c, i) => (
              <span key={i} className="stackAv" style={{ background: c, marginLeft: i ? -8 : 0 }} />
            ))}
          </span>
          <span style={{ flex: 1, textAlign: "left" }}>
            <b>{race.runnersGoing.toLocaleString()} runners going</b> · meetups, stays & shakeouts
          </span>
          <span style={{ color: T.pine, fontWeight: 800 }}>›</span>
        </button>

        {race.alert && <div className="alertStrip big">⚡ {race.alert}</div>}

        <div className="panel">
          <div className="panelTitle">THE COURSE</div>
          <ElevProfile race={race} />
          <div className="triRow">
            <div className="fact"><span className="factNum data">+{race.elevGain}m</span><span className="factLbl">elevation</span></div>
            <div className="fact"><span className="factNum data">{race.weather.split("·")[0]}</span><span className="factLbl">typical race day</span></div>
            <div className="fact"><span className="factNum data">42.2km</span><span className="factLbl">distance</span></div>
          </div>
        </div>

        <div className="panel">
          <div className="panelTitle">PRICE LADDER</div>
          {race.priceTiers.map((t, i) => (
            <div key={i} className="tierRow">
              <div className={"tierDot " + t.status} />
              <div style={{ flex: 1 }}><div className="tierLabel">{t.label}{t.deadline ? ` · until ${t.deadline}` : ""}</div></div>
              <div className={"tierPrice data " + t.status}>€{t.price}</div>
            </div>
          ))}
          <FillTrack pct={race.fill} />
        </div>

        <div className="panel">
          <div className="panelTitle">MAKE IT A TRIP</div>
          <div className="docRow"><span>✈</span><span>Trip estimate ≈ <b>€{race.tripEst.toLocaleString()}</b> — entry, flights & 3 nights</span></div>
          <div className="docRow"><span>🛏</span><span>Runners stay in <b>{race.stay}</b></span></div>
          <div className="docRow"><span>☀</span><span>{race.weather}</span></div>
        </div>

        <div className="panel">
          <div className="panelTitle">REGISTRATION DOCUMENTS</div>
          {race.docs.map((d, i) => (
            <div key={i} className="docRow"><span className="docBox">☐</span><span>{d}</span></div>
          ))}
          <div className="micro" style={{ marginTop: 8, color: T.muted }}>
            Upload deadline: <b>{docDeadline(race.date)}</b>. Follow this race to track them with reminders.
          </div>
        </div>

        <button className={"cta" + (isF ? " ctaOn" : "")} onClick={() => toggleFollow(race.id)}>
          {isF ? "✓ Following — alerts on" : "Follow this race"}
        </button>
        <div className="footnote" style={{ textAlign: "center" }}>
          Following adds it to My Races and turns on price, capacity & deadline alerts.
        </div>
      </div>
    </div>
  );
}

function Alerts({ onOpen }) {
  const icon = { deadline: "⏱", price: "€", capacity: "▲" };
  const col = { deadline: T.blue, price: T.signal, capacity: T.amber };
  return (
    <div>
      <div className="screenHead">
        <div className="eyebrow">LIVE RACE INTEL</div>
        <h1 className="h1">Alerts</h1>
      </div>
      <div style={{ padding: "0 16px 16px" }}>
        {ALERTS.map((a, i) => {
          const race = RACES.find((r) => r.id === a.raceId);
          return (
            <div key={i} className="alertCard">
              <div className="alertIcon" style={{ background: col[a.kind] }}>{icon[a.kind]}</div>
              <div style={{ flex: 1 }}>
                <div className="alertRace" onClick={() => onOpen(race)} style={{ cursor: "pointer" }}>
                  {race.name} <span className="micro" style={{ color: T.muted, fontWeight: 400 }}>· {a.when}</span>
                </div>
                <div className="alertText">{a.text}</div>
                <div style={{ display: "flex", gap: 8, marginTop: 9 }}>
                  <button className="miniBtn pine">{a.action}</button>
                  <button className="miniBtn" onClick={() => onOpen(race)}>View race</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MyRaces({ followed, onOpen }) {
  const [docs, setDocs] = useState({ 0: true });
  const races = RACES.filter((r) => followed.includes(r.id));
  const race = races[0];

  if (!race) {
    return (
      <div>
        <div className="screenHead"><div className="eyebrow">YOUR SEASON</div><h1 className="h1">My Races</h1></div>
        <div className="empty" style={{ padding: "60px 24px" }}>
          No races yet. Follow a race in Discover and it lands here — documents, training, and alerts included.
        </div>
      </div>
    );
  }

  const daysOut = Math.max(0, Math.round((new Date(race.date) - new Date("2026-07-05")) / 86400000));
  const doneCount = Object.values(docs).filter(Boolean).length;

  return (
    <div>
      <div className="screenHead"><div className="eyebrow">YOUR SEASON</div><h1 className="h1">My Races</h1></div>
      <div style={{ padding: "0 16px 16px" }}>
        {races.map((r, idx) => (
          <div key={r.id} className="destCard" onClick={() => onOpen(r)} style={{ marginBottom: 12 }}>
            <Scene id={r.id} height={idx === 0 ? 100 : 64}>
              <div className="sceneOverlay">
                <div>
                  <div className="destName onScene" style={{ fontSize: idx === 0 ? 22 : 18 }}>{r.name}</div>
                  <div className="sceneSub">{fmtDate(r.date)}</div>
                </div>
                <div className="countdown onScene">
                  {Math.max(0, Math.round((new Date(r.date) - new Date("2026-07-05")) / 86400000))}
                  <span>days</span>
                </div>
              </div>
            </Scene>
          </div>
        ))}

        <div className="panel">
          <div className="panelTitle">{race.id} · DOCUMENTS · {doneCount}/{race.docs.length} DONE</div>
          {race.docs.map((d, i) => (
            <div key={i} className="docRow tappable" onClick={() => setDocs({ ...docs, [i]: !docs[i] })}>
              <span className="docBox" style={{ color: docs[i] ? T.green : T.muted }}>{docs[i] ? "☑" : "☐"}</span>
              <span style={{ textDecoration: docs[i] ? "line-through" : "none", color: docs[i] ? T.muted : T.asphalt }}>{d}</span>
            </div>
          ))}
          <div className="micro" style={{ marginTop: 8, color: T.signal, fontWeight: 700 }}>
            ⏱ Upload everything by {docDeadline(race.date)}
          </div>
        </div>

        <div className="panel">
          <div className="panelTitle">TRAINING · WEEK 9 OF 22 · GOAL 3:45</div>
          {TRAINING_WEEK.map((w, i) => (
            <div key={i} className="trainRow" style={{ background: w.today ? T.pineSoft : "transparent", borderRadius: w.today ? 8 : 0 }}>
              <span className="trainDay data" style={{ color: w.today ? T.pine : T.muted }}>{w.day}</span>
              <span style={{ flex: 1, color: w.done ? T.muted : T.asphalt, textDecoration: w.done ? "line-through" : "none", fontWeight: w.today ? 700 : 400 }}>
                {w.session}{w.today ? " · today" : ""}
              </span>
              <span style={{ color: w.done ? T.green : "#CFC9BA" }}>{w.done ? "✓" : "○"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Community({ focus, clearFocus }) {
  const posts = focus ? COMMUNITY.filter((p) => p.raceId === focus.id) : COMMUNITY;
  return (
    <div>
      <div className="screenHead">
        <div className="eyebrow">RUNNERS GOING WHERE YOU'RE GOING</div>
        <h1 className="h1">{focus ? focus.city : "Community"}</h1>
        {focus && (
          <button className="miniBtn" style={{ marginTop: 8 }} onClick={clearFocus}>← All communities</button>
        )}
      </div>

      {focus && (
        <div style={{ padding: "0 16px" }}>
          <div className="panel" style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <div className="fact"><span className="factNum data">{focus.runnersGoing.toLocaleString()}</span><span className="factLbl">going</span></div>
            <div className="fact"><span className="factNum data">3</span><span className="factLbl">meetups</span></div>
            <div className="fact"><span className="factNum data">12</span><span className="factLbl">stay shares</span></div>
          </div>
        </div>
      )}

      <div style={{ padding: "0 16px 16px" }}>
        {posts.length === 0 && <div className="empty">Quiet here so far — be the first to post.</div>}
        {posts.map((p) => (
          <div key={p.id} className="postCard">
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <div className="avatar" style={{ background: p.avatarBg }}>{p.user[0]}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{p.user} <span className="micro" style={{ color: T.muted, fontWeight: 400 }}>· {p.when}</span></div>
                {!focus && <div className="micro data" style={{ color: T.pine, fontWeight: 800 }}>{p.race.toUpperCase()}</div>}
              </div>
            </div>
            <div className="postText">{p.text}</div>
            <div className="postFoot">
              <span>💬 {p.replies} replies</span>
              <span>🏃 {p.going} joining</span>
              <button className="miniBtn">Reply</button>
            </div>
          </div>
        ))}
        <button className="cta">+ Share your upcoming race</button>
      </div>
    </div>
  );
}

/* ---------- follow toast ---------- */

function Toast({ race, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="toast">
      <Scene id={race.id} height={72}>
        <div className="toastInner">
          <div>
            <div className="destName onScene" style={{ fontSize: 20 }}>You're going to {race.city}.</div>
            <div className="sceneSub">Alerts on · added to My Races · {race.runnersGoing.toLocaleString()} runners going</div>
          </div>
        </div>
      </Scene>
    </div>
  );
}

/* ---------- app shell ---------- */

export default function Stridecation() {
  const [tab, setTab] = useState("discover");
  const [detail, setDetail] = useState(null);
  const [followed, setFollowed] = useState(["VAL"]);
  const [focusRace, setFocusRace] = useState(null);
  const [toast, setToast] = useState(null);

  const toggleFollow = (id) => {
    setFollowed((s) => {
      if (s.includes(id)) return s.filter((x) => x !== id);
      setToast(RACES.find((r) => r.id === id));
      return [...s, id];
    });
  };
  const openRace = (r) => setDetail(r);
  const openCommunity = (r) => { setFocusRace(r); setDetail(null); setTab("community"); };

  const TABS = [
    { id: "discover", label: "Discover", icon: "◎" },
    { id: "alerts", label: "Alerts", icon: "⚡" },
    { id: "myraces", label: "My Races", icon: "★" },
    { id: "community", label: "Community", icon: "◍" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#E2DDD1", display: "flex", justifyContent: "center", padding: "24px 8px", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&display=swap');
        .phone { width: 390px; max-width: 100%; background:${T.sand}; border-radius:28px; overflow:hidden;
                 box-shadow:0 24px 60px rgba(30,33,36,.28); display:flex; flex-direction:column;
                 height:min(820px, calc(100vh - 48px)); position:relative; }
        .content { flex:1; overflow-y:auto; }
        .data { font-family:'Barlow Condensed', system-ui, sans-serif; }
        .screenHead { padding:20px 16px 10px; }
        .eyebrow { font-family:'Barlow Condensed',sans-serif; font-weight:700; font-size:11px; letter-spacing:.18em; color:${T.pine}; }
        .h1 { font-family:'Fraunces',serif; font-weight:600; font-size:34px; line-height:1; margin:4px 0 0; color:${T.asphalt}; }
        .micro { font-size:11px; letter-spacing:.04em; }
        .sub { font-size:12px; color:${T.muted}; margin-top:3px; }
        .destName { font-family:'Fraunces',serif; font-weight:600; color:${T.asphalt}; }
        .destName.onScene { color:#fff; text-shadow:0 1px 8px rgba(20,22,24,.45); font-size:21px; }
        .sceneSub { font-size:12px; color:rgba(255,255,255,.92); text-shadow:0 1px 6px rgba(20,22,24,.5); margin-top:2px; }
        .seg { display:flex; background:#EAE5D8; border:1px solid ${T.line}; border-radius:10px; padding:2px; }
        .segBtn { border:none; background:transparent; font-size:12px; font-weight:700; padding:8px 14px;
                  border-radius:8px; cursor:pointer; color:${T.muted}; min-height:34px; }
        .segBtn.on { background:${T.paper}; color:${T.asphalt}; box-shadow:0 1px 2px rgba(0,0,0,.12); }
        .search { display:block; width:calc(100% - 32px); margin:8px 16px 4px; padding:13px 14px; border:1px solid ${T.line};
                  border-radius:12px; background:${T.paper}; font-size:14px; outline:none; }
        .search:focus { border-color:${T.pine}; }
        .chipRow { display:flex; gap:6px; overflow-x:auto; padding:10px 16px 12px; scrollbar-width:none; }
        .chipRow::-webkit-scrollbar { display:none; }
        .chip { flex:0 0 auto; border:1px solid ${T.line}; background:${T.paper}; color:${T.ink2}; font-size:12.5px;
                font-weight:600; padding:9px 14px; border-radius:999px; cursor:pointer; min-height:36px; }
        .chipOn { background:${T.pine}; color:#fff; border-color:${T.pine}; }
        .destCard { background:${T.paper}; border:1px solid ${T.line}; border-radius:18px; overflow:hidden;
                    margin-bottom:14px; cursor:pointer; }
        .destCard:hover { border-color:${T.pine}; }
        .sceneOverlay { position:absolute; inset:0; display:flex; align-items:flex-end; justify-content:space-between;
                        padding:12px 14px; background:linear-gradient(to top, rgba(20,22,24,.42), rgba(20,22,24,0) 55%); }
        .followBtn { border:none; background:rgba(255,253,249,.92); color:${T.pine}; font-size:12.5px; font-weight:800;
                     padding:9px 13px; border-radius:999px; cursor:pointer; min-height:36px; box-shadow:0 2px 8px rgba(0,0,0,.2); }
        .followBtn.on { background:${T.pine}; color:#fff; }
        .destBody { padding:12px 14px 14px; }
        .factRow { display:flex; align-items:center; gap:16px; }
        .triRow { display:flex; align-items:center; gap:22px; margin-top:10px; }
        .fact { display:flex; flex-direction:column; }
        .factNum { font-weight:800; font-size:17px; color:${T.asphalt}; line-height:1.1; }
        .factLbl { font-size:10px; color:${T.muted}; letter-spacing:.05em; text-transform:uppercase; margin-top:1px; }
        .statusChip { margin-left:auto; font-size:10px; font-weight:800; letter-spacing:.08em; padding:5px 9px;
                      border-radius:5px; font-family:'Barlow Condensed',sans-serif; flex:0 0 auto; }
        .alertStrip { margin-top:10px; background:${T.signalSoft}; border:1px solid #F5CDB9; color:#A83409; font-size:12px;
                      font-weight:600; padding:8px 10px; border-radius:9px; }
        .alertStrip.big { margin:0 0 14px; font-size:13px; }
        .footnote { font-size:10.5px; color:${T.muted}; padding:2px 4px 8px; }
        .blurb { font-family:'Fraunces',serif; font-style:italic; font-size:16px; line-height:1.45; color:${T.ink2}; margin:0 0 14px; }
        .heroText { position:absolute; left:16px; right:16px; bottom:14px; }
        .backBtn { background:rgba(20,22,24,.35); border:none; color:#fff; font-size:13px; font-weight:600; cursor:pointer;
                   padding:8px 12px; border-radius:999px; position:absolute; top:12px; left:12px; min-height:34px; }
        .peopleRow { display:flex; width:100%; align-items:center; gap:10px; background:${T.pineSoft};
                     border:1px solid #CBDDD2; border-radius:14px; padding:12px 14px; cursor:pointer; font-size:13px;
                     color:${T.ink2}; margin-bottom:14px; min-height:48px; text-align:left; }
        .avatarStack { display:flex; }
        .stackAv { width:24px; height:24px; border-radius:50%; border:2px solid ${T.pineSoft}; display:inline-block; }
        .panel { background:${T.paper}; border:1px solid ${T.line}; border-radius:16px; padding:14px; margin-bottom:12px; }
        .panelTitle { font-family:'Barlow Condensed',sans-serif; font-weight:800; font-size:13px; letter-spacing:.12em;
                      color:${T.asphalt}; margin-bottom:10px; }
        .tierRow { display:flex; align-items:center; gap:10px; padding:8px 0; border-bottom:1px dashed ${T.line}; }
        .tierRow:last-of-type { border-bottom:none; }
        .tierDot { width:10px; height:10px; border-radius:50%; flex:0 0 auto; }
        .tierDot.sold, .tierDot.closed { background:${T.line}; }
        .tierDot.open { background:${T.green}; }
        .tierDot.upcoming { background:${T.amber}; }
        .tierLabel { font-size:13px; color:${T.ink2}; }
        .tierPrice { font-weight:800; font-size:17px; }
        .tierPrice.sold, .tierPrice.closed { color:${T.muted}; text-decoration:line-through; }
        .tierPrice.open { color:#14764A; }
        .tierPrice.upcoming { color:${T.amber}; }
        .docRow { display:flex; gap:10px; align-items:center; padding:9px 0; font-size:13px; color:${T.asphalt}; min-height:36px; }
        .docRow.tappable { cursor:pointer; }
        .docBox { font-size:17px; color:${T.muted}; }
        .cta { display:block; width:100%; background:${T.pine}; color:#fff; border:none; border-radius:14px;
               padding:15px; font-size:15px; font-weight:800; cursor:pointer; font-family:'Barlow Condensed',sans-serif;
               letter-spacing:.06em; text-transform:uppercase; min-height:48px; }
        .cta.ctaOn { background:${T.paper}; color:${T.pine}; border:1.5px solid ${T.pine}; }
        .alertCard { display:flex; gap:12px; background:${T.paper}; border:1px solid ${T.line}; border-radius:16px;
                     padding:13px; margin-bottom:10px; }
        .alertIcon { width:34px; height:34px; border-radius:10px; color:#fff; display:flex; align-items:center;
                     justify-content:center; font-weight:800; flex:0 0 auto; }
        .alertRace { font-weight:700; font-size:13px; color:${T.asphalt}; }
        .alertText { font-size:13px; color:${T.ink2}; margin-top:3px; line-height:1.4; }
        .countdown { font-family:'Barlow Condensed',sans-serif; font-weight:800; font-size:28px; text-align:center; line-height:1; }
        .countdown.onScene { color:#fff; text-shadow:0 1px 8px rgba(20,22,24,.5); }
        .countdown span { display:block; font-size:10px; letter-spacing:.15em; opacity:.9; }
        .trainRow { display:flex; align-items:center; gap:10px; padding:9px 6px; font-size:13px; min-height:36px; }
        .trainDay { font-weight:800; width:34px; letter-spacing:.05em; }
        .postCard { background:${T.paper}; border:1px solid ${T.line}; border-radius:16px; padding:14px; margin-bottom:12px; }
        .avatar { width:36px; height:36px; border-radius:50%; color:#fff; font-weight:800; display:flex;
                  align-items:center; justify-content:center; flex:0 0 auto; }
        .postText { font-size:13.5px; color:${T.ink2}; line-height:1.5; margin-top:10px; }
        .postFoot { display:flex; gap:14px; align-items:center; margin-top:10px; font-size:12px; color:${T.muted}; }
        .miniBtn { border:1px solid ${T.line}; background:${T.paper}; border-radius:9px; padding:8px 13px;
                   font-size:12px; font-weight:700; cursor:pointer; color:${T.ink2}; min-height:34px; }
        .miniBtn.pine { background:${T.pine}; color:#fff; border-color:${T.pine}; }
        .miniBtn.dark { background:${T.asphalt}; color:#fff; border-color:${T.asphalt}; margin:0; }
        .postFoot .miniBtn { margin-left:auto; }
        .empty { text-align:center; color:${T.muted}; font-size:13px; padding:24px 12px; line-height:1.5; }
        .legend { display:flex; gap:12px; flex-wrap:wrap; margin-top:8px; }
        .legendItem { font-size:10.5px; color:${T.muted}; display:flex; align-items:center; gap:4px; font-weight:600; }
        .dot { width:8px; height:8px; border-radius:50%; display:inline-block; }
        .mapCard { position:absolute; left:10px; right:10px; bottom:44px; background:${T.paper};
                   border:1px solid ${T.line}; border-radius:14px; padding:12px 14px; display:flex; gap:10px;
                   align-items:center; box-shadow:0 10px 28px rgba(30,33,36,.18); }
        .toast { position:absolute; left:12px; right:12px; bottom:76px; border-radius:16px; overflow:hidden;
                 box-shadow:0 14px 36px rgba(30,33,36,.35); animation:toastIn .35s ease; z-index:5; }
        .toastInner { position:absolute; inset:0; display:flex; align-items:center; padding:0 16px;
                      background:linear-gradient(to right, rgba(20,22,24,.45), rgba(20,22,24,.05)); }
        @keyframes toastIn { from { transform:translateY(14px); opacity:0; } to { transform:none; opacity:1; } }
        .tabbar { display:flex; border-top:1px solid ${T.line}; background:${T.paper}; }
        .tabBtn { flex:1; background:none; border:none; padding:10px 4px 12px; cursor:pointer; color:${T.muted}; min-height:52px; }
        .tabBtn.on { color:${T.pine}; }
        .tabIcon { font-size:18px; line-height:1; }
        .tabLabel { font-family:'Barlow Condensed',sans-serif; font-weight:700; font-size:11px; letter-spacing:.08em;
                    text-transform:uppercase; margin-top:3px; }
        @media (prefers-reduced-motion: reduce) { * { transition:none !important; animation:none !important; } }
      `}</style>

      <div className="phone">
        <div className="content">
          {detail ? (
            <EventDetail race={detail} onBack={() => setDetail(null)} followed={followed}
              toggleFollow={toggleFollow} onCommunity={openCommunity} />
          ) : tab === "discover" ? (
            <Discover onOpen={openRace} followed={followed} toggleFollow={toggleFollow} />
          ) : tab === "alerts" ? (
            <Alerts onOpen={openRace} />
          ) : tab === "myraces" ? (
            <MyRaces followed={followed} onOpen={openRace} />
          ) : (
            <Community focus={focusRace} clearFocus={() => setFocusRace(null)} />
          )}
        </div>

        {toast && <Toast race={toast} onDone={() => setToast(null)} />}

        <div className="tabbar">
          {TABS.map((t) => (
            <button key={t.id}
              className={"tabBtn" + (tab === t.id ? " on" : "")}
              onClick={() => { setDetail(null); if (t.id !== "community") setFocusRace(null); setTab(t.id); }}>
              <div className="tabIcon">{t.icon}</div>
              <div className="tabLabel">{t.label}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
