import { useState, useEffect, type ImgHTMLAttributes } from "react";
import { useParams } from "react-router";
import { useShipment } from "../hooks/useShipment";
import { catmullRomToBezierPath, scaleStop } from "../lib/routePath";
import { buildTimeline, type TimelineStep } from "../lib/timeline";
import { daysAway, formatDayMonth, formatDateTime, formatDeliveryWindow } from "../lib/format";
import type { ShipmentStatus } from "../types/shipment";
import { motion } from "framer-motion";
// ── DPMNcoloring color palette ─────────────────────────────────────────────────────────
const DPMNcoloring = {
  blue: "#01BEFE",
  gold: "#FFDD00",
  orange: "#FF7D00",
  pink: "#FF006D",
  lime: "#ADFF02",
  violet: "#8F00FF",
  rainbow: "linear-gradient(90deg,#01BEFE,#FFDD00,#FF7D00,#FF006D,#ADFF02,#8F00FF)",
};

// ── Theme tokens ──────────────────────────────────────────────────────────────
const T = {
  // Light = bright DPMNcoloring: white base, vivid accents
  light: {
    pageBg: "#ffffff",
    navBg: "#FFFFFF",
    navBorder: "rgba(0,0,0,0.08)",
    surface: "#FFFFFF",
    mapBg: "#F0FBFF",
    routeLine: DPMNcoloring.blue,
    routeWidth: "2.5",
    text: "#0A0A0A",
    textSub: "#444444",
    textMuted: "#888888",
    border: "rgba(0,0,0,0.1)",
    borderMed: "rgba(0,0,0,0.15)",
    navActive: DPMNcoloring.pink,
    navInactive: "#888888",
    badge: { bg: DPMNcoloring.lime, text: "#0A0A0A" },
    coin: DPMNcoloring.orange,
    courierMarker: DPMNcoloring.pink,
    courierRing: DPMNcoloring.blue,
    stopDot: DPMNcoloring.orange,
    stopLabel: "#666666",
    toggleBg: "#F0F0F0",
    toggleIcon: "#0A0A0A",
    windowBg: "#FFFBF0",
    windowBorder: DPMNcoloring.gold,
    windowAccent: DPMNcoloring.orange,
    daysColor: DPMNcoloring.pink,
    cardShadow: `4px 4px 0px ${DPMNcoloring.gold}`,
    mapShadow: `4px 4px 0px ${DPMNcoloring.blue}40`,
    productBorder: DPMNcoloring.violet,
    activeRowBg: "#FFFEF5",
    activeLeft: DPMNcoloring.orange,
    stepDoneBg: "#F5FFF0",
    stepDoneCheck: DPMNcoloring.lime,
    stepActiveBg: DPMNcoloring.pink,
    stepActiveIcon: "#FFFFFF",
    stepPendingBorder: "#DDDDDD",
    avatarBg: DPMNcoloring.gold,
    avatarText: "#0A0A0A",
  },
  // Dark = neon-on-black DPMNcoloring
  dark: {
    pageBg: "#0A0A0A",
    navBg: "#0A0A0A",
    navBorder: "rgba(255,255,255,0.07)",
    surface: "#111111",
    mapBg: "#181818",
    routeLine: DPMNcoloring.lime,
    routeWidth: "2.5",
    text: "#FFFFFF",
    textSub: "#AAAAAA",
    textMuted: "#666666",
    border: "rgba(255,255,255,0.08)",
    borderMed: "rgba(255,255,255,0.14)",
    navActive: DPMNcoloring.pink,
    navInactive: "#666666",
    badge: { bg: DPMNcoloring.pink, text: "#FFFFFF" },
    coin: DPMNcoloring.gold,
    courierMarker: DPMNcoloring.pink,
    courierRing: DPMNcoloring.blue,
    stopDot: DPMNcoloring.orange,
    stopLabel: "#666666",
    toggleBg: "#1E1E1E",
    toggleIcon: "#FFFFFF",
    windowBg: "#161620",
    windowBorder: DPMNcoloring.blue,
    windowAccent: DPMNcoloring.blue,
    daysColor: DPMNcoloring.lime,
    cardShadow: `4px 4px 0px ${DPMNcoloring.pink}40`,
    mapShadow: `4px 4px 0px ${DPMNcoloring.lime}30`,
    productBorder: DPMNcoloring.violet,
    activeRowBg: "#161610",
    activeLeft: DPMNcoloring.orange,
    stepDoneBg: "#111811",
    stepDoneCheck: DPMNcoloring.lime,
    stepActiveBg: DPMNcoloring.pink,
    stepActiveIcon: "#FFFFFF",
    stepPendingBorder: "#333333",
    avatarBg: DPMNcoloring.violet,
    avatarText: "#FFFFFF",
  },
} as const;

// typeof T.dark and typeof T.light are two different literal types (their
// hex strings differ), so a variable that can hold either has to be typed
// as the union of both, not just one of them.
type Theme = typeof T.dark | typeof T.light;

// ── Map viewBox ───────────────────────────────────────────────────────────────
// The backend sends route-stop coordinates normalized to 0-1 (see
// lib/routePath.ts's scaleStop), so any viewBox size works — this one is
// kept from the original design.
const VBW = 660;
const VBH = 190;

const STATUS_LABELS: Record<ShipmentStatus, string> = {
  order_placed: "Order placed",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
};

const NAV_ITEMS = ["Feed", "Wishlist", "Orders", "Showcase", "Friends"] as const;

// ─── Sticker SVG shapes ───────────────────────────────────────────────────────

function Sparkle({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="-24 -24 48 48" fill="none">
      <path
        d="M0,-22 C1.5,-3 3,-1.5 22,0 C3,1.5 1.5,3 0,22 C-1.5,3 -3,1.5 -22,0 C-3,-1.5 -1.5,-3 0,-22Z"
        fill={color}
        stroke="white"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Bolt({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="-14 -22 28 44" fill="none">
      <path
        d="M6,-20 L-8,2 L0,2 L-6,20 L12,0 L4,0 L14,-20Z"
        fill={color}
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StarSvg({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="-22 -22 44 44" fill="none">
      <path
        d="M0,-18 L3.8,-5.9 L17.1,-5.9 L6.5,2.3 L10.6,15.3 L0,8.1 L-10.6,15.3 L-6.5,2.3 L-17.1,-5.9 L-3.8,-5.9Z"
        fill={color}
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Flower({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="-20 -20 40 40" fill="none">
      {[0, 72, 144, 216, 288].map((deg, i) => {
        const r = (deg * Math.PI) / 180;
        const cx = Math.cos(r) * 9;
        const cy = Math.sin(r) * 9;
        return <circle key={i} cx={cx} cy={cy} r="7" fill={color} stroke="white" strokeWidth="2" />;
      })}
      <circle cx="0" cy="0" r="5" fill="white" />
    </svg>
  );
}

type StickerType = "sparkle" | "bolt" | "star" | "flower";
interface StickerConfig {
  type: StickerType;
  color: string;
  x: string;
  y: string;
  rotate: number;
  size: number;
  delay: number;
}

const STICKERS: StickerConfig[] = [
  { type: "sparkle", color: DPMNcoloring.pink, x: "7%", y: "7%", rotate: 15, size: 64, delay: 0 },
  { type: "bolt", color: DPMNcoloring.pink, x: "86%", y: "5%", rotate: -12, size: 54, delay: 0.5 },
  { type: "star", color: DPMNcoloring.lime, x: "12%", y: "46%", rotate: 8, size: 38, delay: 1.0 },
  { type: "sparkle", color: "#01BEFE", x: "82%", y: "60%", rotate: -18, size: 40, delay: 0.7 },
  { type: "bolt", color: DPMNcoloring.violet, x: "13%", y: "83%", rotate: 22, size: 50, delay: 0.3 },
  { type: "flower", color: DPMNcoloring.orange, x: "92%", y: "88%", rotate: -5, size: 24, delay: 0.9 },
  { type: "sparkle", color: DPMNcoloring.pink, x: "93%", y: "40%", rotate: 10, size: 54, delay: 0.4 },
  { type: "bolt", color: DPMNcoloring.gold, x: "1%", y: "23%", rotate: -8, size: 58, delay: 1.2 },
  { type: "star", color: "#01BEFE", x: "46%", y: "1%", rotate: 20, size: 42, delay: 0.6 },
  { type: "flower", color: DPMNcoloring.violet, x: "80%", y: "22%", rotate: -5, size: 38, delay: 0.8 },
  { type: "sparkle", color: DPMNcoloring.lime, x: "55%", y: "88%", rotate: 12, size: 46, delay: 0.2 },
  { type: "star", color: DPMNcoloring.orange, x: "3%", y: "70%", rotate: -10, size: 40, delay: 1.4 },
];

function StickerEl({ type, color, size }: { type: StickerType; color: string; size: number }) {
  if (type === "sparkle") return <Sparkle color={color} size={size} />;
  if (type === "bolt") return <Bolt color={color} size={size} />;
  if (type === "flower") return <Flower color={color} size={size} />;
  return <StarSvg color={color} size={size} />;
}

function BackgroundStickers({ isDark }: { isDark: boolean }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {STICKERS.map((s, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: s.x, top: s.y, rotate: s.rotate, opacity: isDark ? 0.22 : 0.78 }}
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3.2 + s.delay * 0.5, repeat: Infinity, ease: "easeInOut", delay: s.delay }}
        >
          <StickerEl type={s.type} color={s.color} size={s.size} />
        </motion.div>
      ))}
    </div>
  );
}

// ── TrackShipmentPage ────────────────────────────────────────────────────────
export function TrackShipmentPage() {
  // :shipmentId comes from the URL, e.g. /track/665f2000aabbccddeeff0011 —
  // wired up in App.tsx's <Route path="/track/:shipmentId">.
  const { shipmentId } = useParams<{ shipmentId: string }>();
  const { shipment, isLoading, error } = useShipment(shipmentId);

  const [isDark, setIsDark] = useState(false);
  const [pulse, setPulse] = useState(0);

  const tk: Theme = isDark ? T.dark : T.light;

  // Purely decorative pulse-ring animation on the courier marker — unrelated
  // to real shipment data, so it keeps running regardless of loading state.
  useEffect(() => {
    const id = setInterval(() => setPulse((p) => (p + 0.04) % 1), 40);
    return () => clearInterval(id);
  }, []);

  const pulseR = 10 + pulse * 14;
  const pulseOp = (1 - pulse) * 0.5;

  // The backend sends route stops and the courier's position normalized to
  // 0-1; scaleStop maps them into this map's pixel viewBox, and
  // catmullRomToBezierPath draws a smooth line through however many stops
  // this particular shipment has (2-6, not a fixed number).
  const routePoints = shipment ? shipment.route.map((stop) => scaleStop(stop, VBW, VBH)) : [];
  const routeD = catmullRomToBezierPath(routePoints);
  const courierPos = shipment ? scaleStop(shipment.courierPosition, VBW, VBH) : { x: 0, y: 0 };

  return (
    <div
      style={{
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
        background: tk.pageBg,
        fontFamily: "'Inter', -apple-system, sans-serif",
        transition: "background 0.25s",
      }}
    >
      <BackgroundStickers isDark={isDark} />
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        ::-webkit-scrollbar { display: none; }
        body { margin: 0; }

        /* ── Responsive helpers ── */
        .nav-links   { display: flex; }
        .nav-coin    { display: flex; }
        .hdr-row     { flex-direction: row; align-items: flex-start; }
        .hdr-arrival { text-align: right; }
        .product-info{ flex-direction: row; align-items: center; }
        .product-img { width: 80px; height: 80px; border-radius: 12px; flex-shrink: 0; }
        .bottom-grid { grid-template-columns: 1fr 1fr; }
        .page-pad    { padding: 28px 24px 56px; }
        .map-outer   { padding: 16px 10px 14px; }

        @media (max-width: 640px) {
          .nav-links   { display: none !important; }
          .nav-coin    { display: none !important; }
          .hdr-row     { flex-direction: column !important; gap: 14px !important; }
          .hdr-arrival { text-align: left !important; }
          .product-info{ flex-direction: row !important; align-items: center !important; }
          .product-img { width: 64px !important; height: 64px !important; border-radius: 10px !important; }
          .bottom-grid { grid-template-columns: 1fr !important; }
          .page-pad    { padding: 20px 16px 48px !important; }
          .map-outer   { padding: 12px 4px 10px !important; }
          .h1-title    { font-size: 22px !important; }
          .arrive-time { font-size: 17px !important; }
        }

        /* DPMNcoloring hover micro-interactions */
        .dpmncoloring-card:hover { transform: translate(-1px, -1px); }
        .dpmncoloring-card { transition: transform 0.15s ease, box-shadow 0.15s ease; }

        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes blink-dot { 0%,49%{opacity:1} 50%,100%{opacity:0.2} }
        .blink { animation: blink-dot 1.2s step-start infinite; }
      `}</style>

      {/* ── NAV ── */}
      <nav
        style={{
          background: tk.navBg,
          borderBottom: `1px solid ${tk.navBorder}`,
          position: "sticky",
          top: 0,
          zIndex: 50,
          transition: "background 0.25s",
        }}
      >
        {/* Rainbow stripe */}
        <div style={{ height: 3, background: DPMNcoloring.rainbow }} />

        <div style={{ height: 50, display: "flex", alignItems: "center", paddingLeft: 20, paddingRight: 20 }}>
          {/* Logo */}
          <span
            style={{
              fontSize: 17,
              fontWeight: 900,
              letterSpacing: "-0.04em",
              marginRight: 28,
              flexShrink: 0,
              background: DPMNcoloring.blue,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            DPMN
          </span>

          {/* Nav links */}
          <div className="nav-links" style={{ alignItems: "center", gap: 2, flex: 1 }}>
            {NAV_ITEMS.map((item) => (
              <NavItem key={item} label={item} active={item === "Orders"} tk={tk} isDark={isDark} />
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginLeft: "auto" }}>
            {/* Coin */}
            <div className="nav-coin" style={{ alignItems: "center", gap: 5 }}>
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="7.5" fill={tk.coin} />
                <text
                  x="8"
                  y="11.5"
                  textAnchor="middle"
                  fill="#000"
                  fontSize="7"
                  fontWeight="700"
                  fontFamily="Inter,sans-serif"
                >
                  $
                </text>
              </svg>
              <span style={{ fontSize: 13, fontWeight: 700, color: tk.text, letterSpacing: "-0.01em" }}>2,140</span>
            </div>

            {/* Dark/light toggle */}
            <button
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: tk.toggleBg,
                border: `1.5px solid ${tk.border}`,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 0.2s",
                flexShrink: 0,
              }}
            >
              {isDark ? <SunIcon color={tk.toggleIcon} /> : <MoonIcon color={tk.toggleIcon} />}
            </button>

            {/* Avatar */}
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: tk.avatarBg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 800,
                color: tk.avatarText,
                letterSpacing: "0.04em",
                flexShrink: 0,
                border: `2px solid ${isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"}`,
              }}
            >
              AV
            </div>
          </div>
        </div>
      </nav>

      {/* ── PAGE CONTENT ── */}
      <main className="page-pad" style={{ position: "relative", zIndex: 1, maxWidth: 720, margin: "0 auto" }}>
        {isLoading && <CenteredMessage tk={tk} text="Loading shipment…" />}
        {!isLoading && (error || !shipment) && <CenteredMessage tk={tk} text={error ?? "Shipment not found."} />}
        {!isLoading && shipment && (
          <>
            {/* ── Header ── */}
            <div style={{ marginBottom: 20 }}>
              <h1
                className="h1-title"
                style={{
                  fontSize: 20,
                  fontWeight: 500,
                  letterSpacing: "-0.04em",
                  color: tk.text,
                  marginBottom: 10,
                  lineHeight: 1.15,
                }}
              >
                Track your package
              </h1>
              {/* <p
                style={{
                  fontSize: 12,
                  color: tk.textMuted,
                  marginBottom: 10,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  fontWeight: 600,
                }}
              >
                Order #{shipment.id}
              </p> */}

              <div className="hdr-row" style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
                {/* Product image + title */}
                <div className="product-info" style={{ display: "flex", gap: 14, minWidth: 0 }}>
                  {/* Product photo — violet border DPMNcoloring frame */}
                  <div
                    className="product-img"
                    style={{
                      overflow: "hidden",
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: `2.5px solid ${tk.productBorder}`,
                      boxShadow: `3px 3px 0px ${DPMNcoloring.pink}`,
                      background: isDark ? "#1a1a1a" : "#f0f0f8",
                    }}
                  >
                    {shipment.productImageURL ? (
                      <ImageWithFallback
                        src={shipment.productImageURL}
                        alt={shipment.productName}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    ) : (
                      <BoxIcon color={tk.textMuted} size={28} />
                    )}
                  </div>

                  {/* Title + meta */}
                  <div style={{ minWidth: 0 }}>
                    {/* <h1
                      className="h1-title"
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        letterSpacing: "-0.04em",
                        color: tk.text,
                        margin: 0,
                        lineHeight: 1.15,
                      }}
                    >
                      Track your package
                    </h1> */}
                    <p
                      style={{
                        fontSize: 12,
                        color: tk.textMuted,
                        marginBottom: 10,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        fontWeight: 600,
                      }}
                    >
                      Order #{shipment.id}
                    </p>
                    <p
                      style={{
                        fontSize: 20,
                        color: tk.text,
                        marginTop: 4,
                        letterSpacing: "-0.01em",
                        marginBottom: 0,
                      }}
                    >
                      {shipment.productName}
                    </p>
                    <p style={{ fontSize: 12, color: tk.textMuted, marginTop: 2, marginBottom: 0 }}>
                      Placed {formatDayMonth(shipment.placedAt)}
                    </p>
                  </div>
                </div>

                {/* Arrival info */}
                <div className="hdr-arrival" style={{ flexShrink: 0 }}>
                  <p
                    style={{
                      fontSize: 11,
                      color: tk.textMuted,
                      marginBottom: 4,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      fontWeight: 600,
                    }}
                  >
                    Arriving
                  </p>
                  <p
                    className="arrive-time"
                    style={{
                      fontSize: 20,
                      fontWeight: 800,
                      letterSpacing: "-0.03em",
                      color: tk.text,
                      margin: 0,
                      lineHeight: 1.2,
                    }}
                  >
                    {formatDayMonth(shipment.deliveredAt ?? shipment.estimatedDeliveryAt)}
                  </p>
                  <StatusBadge label={STATUS_LABELS[shipment.status]} tk={tk} />
                </div>
              </div>
            </div>

            {/* ── Map card ── */}
            <div
              className="map-outer dpmncoloring-card"
              style={{
                background: tk.surface,
                borderRadius: 16,
                marginBottom: 14,
                border: `2px solid ${isDark ? DPMNcoloring.lime + "40" : DPMNcoloring.blue + "50"}`,
                overflow: "hidden",
                boxShadow: tk.mapShadow,
                transition: "background 0.25s, box-shadow 0.15s",
              }}
            >
              <svg
                width="100%"
                viewBox={`0 0 ${VBW} ${VBH}`}
                preserveAspectRatio="xMidYMid meet"
                style={{ display: "block" }}
              >
                <defs>
                  <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="50%" stopColor={isDark ? DPMNcoloring.lime : DPMNcoloring.pink} />
                    <stop offset="100%" stopColor={DPMNcoloring.orange} />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Map bg */}
                <rect x="10" y="8" width={VBW - 20} height={VBH - 16} rx="10" fill={tk.mapBg} />

                {/* Route glow layer */}
                <path
                  d={routeD}
                  fill="none"
                  stroke={tk.routeLine}
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity="0.15"
                />
                {/* Route main — gradient */}
                <path
                  d={routeD}
                  fill="none"
                  stroke="url(#routeGrad)"
                  strokeWidth={tk.routeWidth}
                  strokeDasharray="6 5"
                  strokeLinecap="round"
                />

                {/* Stop nodes — however many stops this shipment's route has (2-6) */}
                {shipment.route.map((stop, i) => (
                  <StopNode
                    key={stop.key}
                    x={routePoints[i].x}
                    y={routePoints[i].y}
                    label={stop.label}
                    labelPos={i % 2 === 0 ? "below" : "above"}
                    tk={tk}
                    icon={stop.key === "warehouse" ? "warehouse" : stop.key === "your_door" ? "house" : undefined}
                  />
                ))}

                {/* Courier — neon pink marker, positioned from the live courierPosition
                the backend computes; the transform transition glides it to each
                25s poll's new spot instead of snapping. */}
                <g
                  style={{
                    transform: `translate(${courierPos.x}px, ${courierPos.y}px)`,
                    transition: "transform 1.2s ease-out",
                  }}
                >
                  {/* Outer pulse ring */}
                  <circle
                    cx={0}
                    cy={0}
                    r={pulseR}
                    fill="none"
                    stroke={tk.courierRing}
                    strokeWidth="1.2"
                    opacity={pulseOp}
                  />
                  {/* Inner ring */}
                  <circle cx={0} cy={0} r={13} fill="none" stroke={tk.courierMarker} strokeWidth="1.2" opacity={0.3} />
                  {/* Filled marker */}
                  <circle cx={0} cy={0} r={9} fill={tk.courierMarker} filter="url(#glow)" />
                  <circle cx={0} cy={0} r={3.5} fill={isDark ? "#0A0A0A" : "#FFFFFF"} />
                  <text
                    x={0}
                    y={-19}
                    textAnchor="middle"
                    fill={tk.courierMarker}
                    fontSize="10"
                    fontFamily="'Inter',sans-serif"
                    fontWeight="700"
                  >
                    Courier · current
                  </text>
                </g>
              </svg>
            </div>

            {/* ── Timeline ── */}
            <div
              className="dpmncoloring-card"
              style={{
                background: tk.surface,
                borderRadius: 16,
                overflow: "hidden",
                border: `2px solid ${tk.border}`,
                marginBottom: 16,
                boxShadow: tk.cardShadow,
                transition: "background 0.25s, box-shadow 0.15s",
              }}
            >
              {buildTimeline(shipment).map((step, i, arr) => (
                <TimelineRow key={i} step={step} isLast={i === arr.length - 1} tk={tk} />
              ))}
            </div>

            {/* ── Bottom cards ── */}
            <div className="bottom-grid" style={{ display: "grid", gap: 14 }}>
              {/* Courier card */}
              <div
                className="dpmncoloring-card"
                style={{
                  background: tk.surface,
                  borderRadius: 16,
                  padding: "18px 20px",
                  border: `2px solid ${tk.border}`,
                  boxShadow: `4px 4px 0px ${DPMNcoloring.blue}40`,
                  transition: "background 0.25s, box-shadow 0.15s",
                }}
              >
                <p
                  style={{
                    fontSize: 10,
                    color: tk.textMuted,
                    marginBottom: 12,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    fontWeight: 700,
                  }}
                >
                  Courier
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      borderRadius: "50%",
                      padding: 2,
                      background: DPMNcoloring.rainbow,
                      display: "inline-block",
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: tk.avatarBg,
                        color: tk.avatarText,
                        fontSize: 16,
                        fontWeight: 800,
                        letterSpacing: "0.02em",
                        border: `2px solid ${tk.surface}`,
                      }}
                    >
                      {shipment.courier.name.charAt(0)}
                    </div>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: tk.text, letterSpacing: "-0.02em" }}>
                      {shipment.courier.name}
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 3 }}>
                      <TruckMiniIcon color={tk.textMuted} />
                      <p style={{ margin: 0, fontSize: 13, color: tk.textSub, letterSpacing: "-0.01em" }}>
                        {shipment.courier.vehicle}
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 5 }}>
                      <StarIcon color={DPMNcoloring.gold} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: tk.text }}>
                        {shipment.courier.rating.toFixed(2)}
                      </span>
                      <span style={{ fontSize: 12, color: tk.textMuted }}>
                        · {shipment.courier.deliveryCount} deliveries
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery window card */}
              <div
                className="dpmncoloring-card"
                style={{
                  background: tk.surface,
                  borderRadius: 16,
                  padding: "18px 20px",
                  border: `2px solid ${tk.border}`,
                  boxShadow: `4px 4px 0px ${DPMNcoloring.pink}40`,
                  transition: "background 0.25s, box-shadow 0.15s",
                }}
              >
                <p
                  style={{
                    fontSize: 10,
                    color: tk.textMuted,
                    marginBottom: 14,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    fontWeight: 700,
                  }}
                >
                  Delivery Window
                </p>

                {/* Days callout */}
                {shipment.status === "delivered" ? (
                  <div style={{ marginBottom: 14 }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 20,
                        fontWeight: 800,
                        letterSpacing: "-0.03em",
                        color: tk.daysColor,
                      }}
                    >
                      Delivered
                    </p>
                    <p style={{ margin: "2px 0 0", fontSize: 12, color: tk.textMuted }}>
                      {formatDateTime(shipment.deliveredAt!)}
                    </p>
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 14 }}>
                    <span
                      style={{
                        fontSize: 48,
                        fontWeight: 900,
                        letterSpacing: "-0.06em",
                        lineHeight: 1,
                        color: tk.daysColor,
                      }}
                    >
                      {daysAway(shipment.estimatedDeliveryAt)}
                    </span>
                    <div>
                      <p
                        style={{
                          margin: 0,
                          fontSize: 13,
                          fontWeight: 700,
                          color: tk.textSub,
                          letterSpacing: "-0.01em",
                        }}
                      >
                        days away
                      </p>
                      <p style={{ margin: "1px 0 0", fontSize: 12, color: tk.textMuted }}>
                        {formatDayMonth(shipment.estimatedDeliveryAt)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Time window pill — the backend only calculates a single
                estimatedDeliveryAt instant, not a range, so this window is
                derived as ±2h around that real timestamp rather than a fixed
                clock range unrelated to the actual date. */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "11px 14px",
                    borderRadius: 10,
                    background: tk.windowBg,
                    border: `2px solid ${tk.windowBorder}`,
                  }}
                >
                  <ClockIcon color={tk.windowAccent} />
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: tk.text, letterSpacing: "-0.02em" }}>
                      {formatDeliveryWindow(shipment.estimatedDeliveryAt)}
                    </p>
                    <p style={{ margin: "2px 0 0", fontSize: 12, color: tk.textSub }}>Estimated delivery window</p>
                  </div>
                </div>

                {/* Address — no recipient-nickname field exists yet (that needs
                a User model, which doesn't exist in the backend yet; once it
                does, shipment.userId is already in the API response to look
                it up with). Just the real address for now. */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 8,
                    marginTop: 14,
                    paddingTop: 14,
                    borderTop: `1px solid ${tk.border}`,
                  }}
                >
                  <LocationIcon color={tk.textMuted} />
                  <div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 14,
                        fontWeight: 600,
                        color: tk.text,
                        letterSpacing: "-0.02em",
                        lineHeight: 1.3,
                      }}
                    >
                      {shipment.destinationAddress.line1}
                    </p>
                    <p style={{ margin: "2px 0 0", fontSize: 13, color: tk.textSub }}>
                      {shipment.destinationAddress.city}, {shipment.destinationAddress.state}{" "}
                      {shipment.destinationAddress.zip}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function ImageWithFallback(props: ImgHTMLAttributes<HTMLImageElement>) {
  const [didError, setDidError] = useState(false);
  const { src, alt, style, className, ...rest } = props;

  // Reset the fallback whenever the image source changes — otherwise a
  // broken image on one shipment permanently blanks this slot for every
  // shipment viewed afterward, since React Router keeps this component
  // mounted across a route-param-only navigation instead of remounting it.
  useEffect(() => {
    setDidError(false);
  }, [src]);

  const handleError = () => {
    setDidError(true);
  };

  return didError ? (
    <div
      className={`inline-block bg-gray-100 ${className ?? ""}`}
      style={style}
      data-original-url={src}
      role="img"
      aria-label={alt}
    />
  ) : (
    <img src={src} alt={alt} className={className} style={style} {...rest} onError={handleError} />
  );
}

function CenteredMessage({ text, tk }: { text: string; tk: Theme }) {
  return <div style={{ padding: "80px 20px", textAlign: "center", color: tk.textSub, fontSize: 15 }}>{text}</div>;
}

function NavItem({ label, active, tk, isDark }: { label: string; active: boolean; tk: Theme; isDark: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 5,
        padding: "5px 12px",
        borderRadius: 8,
        cursor: "pointer",
        color: active ? tk.navActive : tk.navInactive,
        fontWeight: active ? 700 : 400,
        fontSize: 14,
        letterSpacing: "-0.01em",
        background: active ? (isDark ? "rgba(255,0,109,0.1)" : "rgba(255,0,109,0.06)") : "transparent",
        borderBottom: active ? `2px solid ${DPMNcoloring.pink}` : "2px solid transparent",
      }}
    >
      {label === "Feed" && <HomeIcon color="currentColor" size={14} />}
      {label === "Wishlist" && <HeartIcon color="currentColor" size={14} />}
      {label === "Orders" && <BoxIcon color="currentColor" size={14} />}
      {label === "Showcase" && <GridIcon color="currentColor" size={14} />}
      {label === "Friends" && <UsersIcon color="currentColor" size={14} />}
      {label}
    </div>
  );
}

function StatusBadge({ label, tk }: { label: string; tk: Theme }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        marginTop: 7,
        padding: "4px 10px",
        borderRadius: 6,
        background: tk.badge.bg,
        color: tk.badge.text,
        fontSize: 12,
        fontWeight: 800,
        letterSpacing: "0.02em",
        border: `1.5px solid ${tk.badge.text === "#FFFFFF" ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.1)"}`,
      }}
    >
      <span
        className="blink"
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: tk.badge.text,
          display: "inline-block",
          opacity: 0.7,
        }}
      />
      {label}
    </span>
  );
}

function StopNode({
  x,
  y,
  label,
  labelPos,
  tk,
  icon,
}: {
  x: number;
  y: number;
  label: string;
  labelPos: "above" | "below";
  tk: Theme;
  icon?: "warehouse" | "house";
}) {
  const lOff = 14;
  const ly = labelPos === "above" ? y - lOff : y + lOff + 3;

  if (icon === "house") {
    return (
      <g>
        <g transform={`translate(${x - 11}, ${y - 13})`}>
          <path
            d="M11 2L1 9.5h2.5V18h5v-5h5v5h5V9.5H21L11 2z"
            fill="none"
            stroke={tk.stopDot}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </g>
        <text
          x={x}
          y={ly + 5}
          textAnchor="middle"
          fill={tk.stopLabel}
          fontSize="9.5"
          fontFamily="'Inter',sans-serif"
          fontWeight="600"
        >
          {label}
        </text>
      </g>
    );
  }

  return (
    <g>
      <circle cx={x} cy={y} r={6} fill={tk.mapBg} stroke={tk.stopDot} strokeWidth="2" />
      <circle cx={x} cy={y} r={2.5} fill={tk.stopDot} />
      <text
        x={x}
        y={ly}
        textAnchor="middle"
        fill={tk.stopLabel}
        fontSize="9.5"
        fontFamily="'Inter',sans-serif"
        fontWeight="600"
      >
        {label}
      </text>
    </g>
  );
}

function TimelineRow({ step, isLast, tk }: { step: TimelineStep; isLast: boolean; tk: Theme }) {
  const isActive = step.status === "active";
  const isDone = step.status === "done";
  const isPending = step.status === "pending";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        padding: "10px 20px",
        borderBottom: isLast ? "none" : `1px solid ${tk.border}`,
        borderLeft: isActive ? `3px solid ${tk.activeLeft}` : "3px solid transparent",
        gap: 14,
        background: isActive ? tk.activeRowBg : "transparent",
      }}
    >
      {/* Icon */}
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: isActive ? tk.stepActiveBg : isDone ? tk.stepDoneBg : "transparent",
          border: isPending ? `2px dashed ${tk.stepPendingBorder}` : isActive || isDone ? "none" : "none",
          marginTop: 1,
        }}
      >
        {isDone && (
          <svg width="13" height="11" viewBox="0 0 13 11" fill="none">
            <path
              d="M1.5 5.5L5 9L11.5 1.5"
              stroke={tk.stepDoneCheck}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {isActive && <TruckIcon color={tk.stepActiveIcon} />}
        {isPending && <div style={{ width: 8, height: 8, borderRadius: "50%", background: tk.stepPendingBorder }} />}
      </div>

      <div style={{ flex: 1 }}>
        <p
          style={{
            margin: 0,
            fontSize: 15,
            letterSpacing: "-0.02em",
            lineHeight: 1.4,
            fontWeight: isActive ? 700 : isDone ? 500 : 400,
            color: isPending ? tk.textMuted : tk.text,
          }}
        >
          {step.title}
        </p>
        <p
          style={{
            margin: "2px 0 0",
            fontSize: 13,
            color: isActive ? tk.textSub : tk.textMuted,
            letterSpacing: "-0.01em",
          }}
        >
          {step.meta}
        </p>
      </div>

      {isActive && (
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: DPMNcoloring.lime,
            flexShrink: 0,
            marginTop: 6,
            boxShadow: `0 0 8px ${DPMNcoloring.lime}`,
          }}
          className="blink"
        />
      )}
    </div>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────────────
const iconBase = (size = 16) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none" as const,
  stroke: "currentColor" as const,
  strokeWidth: "2" as const,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

function SunIcon({ color }: { color: string }) {
  return (
    <svg {...iconBase(16)} stroke={color}>
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}
function MoonIcon({ color }: { color: string }) {
  return (
    <svg {...iconBase(16)} stroke={color}>
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  );
}
function HomeIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}
function HeartIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
    </svg>
  );
}
function BoxIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}
function GridIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}
function UsersIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}
function StarIcon({ color }: { color: string }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill={color}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function TruckIcon({ color }: { color: string }) {
  return (
    <svg width="16" height="13" viewBox="0 0 24 19" fill="none">
      <rect x="1" y="4" width="15" height="12" rx="1.5" fill={color} />
      <path d="M16 7h4.5L23 12v5h-7V7z" fill={color} />
      <circle
        cx="5.5"
        cy="17"
        r="2.2"
        fill="transparent"
        stroke={color === "#FFFFFF" ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.3)"}
        strokeWidth="1.2"
      />
      <circle
        cx="19.5"
        cy="17"
        r="2.2"
        fill="transparent"
        stroke={color === "#FFFFFF" ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.3)"}
        strokeWidth="1.2"
      />
      <rect
        x="3"
        y="7"
        width="5"
        height="3.5"
        rx="0.8"
        fill={color === "#FFFFFF" ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.2)"}
      />
    </svg>
  );
}
function TruckMiniIcon({ color }: { color: string }) {
  return (
    <svg
      width="15"
      height="11"
      viewBox="0 0 22 16"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="1" y="3" width="13" height="10" rx="1" />
      <path d="M14 6h4l3 4v4h-7V6z" />
      <circle cx="5" cy="14" r="2" />
      <circle cx="18" cy="14" r="2" />
    </svg>
  );
}
function ClockIcon({ color }: { color: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
function LocationIcon({ color }: { color: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, marginTop: 2 }}
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
