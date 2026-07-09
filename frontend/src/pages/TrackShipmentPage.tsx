import {
  useState,
  useEffect,
  type CSSProperties,
  type ImgHTMLAttributes,
} from "react";
import { useParams } from "react-router";
import { useShipment } from "../hooks/useShipment";
import { catmullRomToBezierPath, scaleStop } from "../lib/routePath";
import { buildTimeline, type TimelineStep } from "../lib/timeline";
import {
  daysAway,
  formatDayMonth,
  formatDateTime,
  formatDeliveryWindow,
} from "../lib/format";
import type { ShipmentStatus } from "../types/shipment";
import styles from "./TrackShipmentPage.module.css";
import { Navbar } from "../components/Navbar";
import { BackgroundStickers } from "../components/BackgroundStickers";
import {
  BoxIcon,
  ClockIcon,
  LocationIcon,
  TruckIcon,
  TruckMiniIcon,
  StarIcon,
} from "../components/icons";
import { DPMNcoloring } from "../lib/dpmncoloring";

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
    navActiveBg: "rgba(255,0,109,0.06)",
    badge: { bg: DPMNcoloring.lime, text: "#0A0A0A" },
    badgeBorder: "rgba(0,0,0,0.1)",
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
    mapBorder: `${DPMNcoloring.blue}50`,
    productBorder: DPMNcoloring.violet,
    productImgBg: "#f0f0f8",
    activeRowBg: "#FFFEF5",
    activeLeft: DPMNcoloring.orange,
    stepDoneBg: "#F5FFF0",
    stepDoneCheck: DPMNcoloring.lime,
    stepActiveBg: DPMNcoloring.pink,
    stepActiveIcon: "#FFFFFF",
    stepPendingBorder: "#DDDDDD",
    avatarBg: DPMNcoloring.violet,
    avatarText: "#ffffff",
    avatarRing: "rgba(0,0,0,0.1)",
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
    navActiveBg: "rgba(255,0,109,0.1)",
    badge: { bg: DPMNcoloring.pink, text: "#FFFFFF" },
    badgeBorder: "rgba(255,255,255,0.2)",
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
    mapBorder: `${DPMNcoloring.lime}40`,
    productBorder: DPMNcoloring.violet,
    productImgBg: "#1a1a1a",
    activeRowBg: "#161610",
    activeLeft: DPMNcoloring.orange,
    stepDoneBg: "#111811",
    stepDoneCheck: DPMNcoloring.lime,
    stepActiveBg: DPMNcoloring.pink,
    stepActiveIcon: "#FFFFFF",
    stepPendingBorder: "#333333",
    avatarBg: DPMNcoloring.violet,
    avatarText: "#FFFFFF",
    avatarRing: "rgba(255,255,255,0.15)",
  },
} as const;

type Theme = typeof T.dark | typeof T.light;

// Every color/shadow token in the theme is exposed as a CSS custom property
// on the page root, so TrackShipmentPage.module.css can stay static and
// theme-agnostic while still reading the right value for light vs dark.
function themeVars(tk: Theme): CSSProperties {
  return {
    "--page-bg": tk.pageBg,
    "--nav-bg": tk.navBg,
    "--nav-border": tk.navBorder,
    "--surface": tk.surface,
    "--map-bg": tk.mapBg,
    "--text": tk.text,
    "--text-sub": tk.textSub,
    "--text-muted": tk.textMuted,
    "--border": tk.border,
    "--border-med": tk.borderMed,
    "--nav-active": tk.navActive,
    "--nav-inactive": tk.navInactive,
    "--nav-active-bg": tk.navActiveBg,
    "--badge-bg": tk.badge.bg,
    "--badge-text": tk.badge.text,
    "--badge-border": tk.badgeBorder,
    "--coin": tk.coin,
    "--courier-marker": tk.courierMarker,
    "--courier-ring": tk.courierRing,
    "--stop-dot": tk.stopDot,
    "--stop-label": tk.stopLabel,
    "--toggle-bg": tk.toggleBg,
    "--toggle-icon": tk.toggleIcon,
    "--window-bg": tk.windowBg,
    "--window-border": tk.windowBorder,
    "--window-accent": tk.windowAccent,
    "--days-color": tk.daysColor,
    "--card-shadow": tk.cardShadow,
    "--map-shadow": tk.mapShadow,
    "--map-border": tk.mapBorder,
    "--product-border": tk.productBorder,
    "--product-img-bg": tk.productImgBg,
    "--active-row-bg": tk.activeRowBg,
    "--active-left": tk.activeLeft,
    "--step-done-bg": tk.stepDoneBg,
    "--step-done-check": tk.stepDoneCheck,
    "--step-active-bg": tk.stepActiveBg,
    "--step-active-icon": tk.stepActiveIcon,
    "--step-pending-border": tk.stepPendingBorder,
    "--avatar-bg": tk.avatarBg,
    "--avatar-text": tk.avatarText,
    "--avatar-ring": tk.avatarRing,
  } as CSSProperties;
}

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

// ── TrackShipmentPage ────────────────────────────────────────────────────────
export function TrackShipmentPage() {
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
  // this particular shipment has (2-6 stops, not a fixed number).
  const routePoints = shipment
    ? shipment.route.map((stop) => scaleStop(stop, VBW, VBH))
    : [];
  const routeD = catmullRomToBezierPath(routePoints);
  const courierPos = shipment
    ? scaleStop(shipment.courierPosition, VBW, VBH)
    : { x: 0, y: 0 };

  return (
    <div className={styles.page} style={themeVars(tk)}>
      <BackgroundStickers isDark={isDark}>
        <Navbar activeItem="Profile" />

        {/* ── PAGE CONTENT ── */}
        <main className={styles.main}>
          {isLoading && <CenteredMessage text="Loading shipment…" />}
          {!isLoading && (error || !shipment) && (
            <CenteredMessage text={error ?? "Shipment not found."} />
          )}
          {!isLoading && shipment && (
            <>
              {/* ── Header ── */}
              <div className={styles.header}>
                <h1 className={styles.title}>Track your package</h1>
                <div className={styles.hdrRow}>
                  {/* Product image + title */}
                  <div className={styles.productInfo}>
                    {/* Product photo — violet border DPMNcoloring frame */}
                    <div className={styles.productImg}>
                      {shipment.productImageURL ? (
                        <ImageWithFallback
                          src={shipment.productImageURL}
                          alt={shipment.productName}
                          className={styles.productImage}
                        />
                      ) : (
                        <BoxIcon color={tk.textMuted} size={28} />
                      )}
                    </div>

                    {/* Title + meta */}
                    <div className={styles.titleMeta}>
                      <p className={styles.orderNumber}>Order #{shipment.id}</p>
                      <p className={styles.productName}>
                        {shipment.productName}
                      </p>
                      <p className={styles.placedDate}>
                        Placed {formatDayMonth(shipment.placedAt)}
                      </p>
                    </div>
                  </div>

                  {/* Arrival info */}
                  <div className={styles.hdrArrival}>
                    <p className={styles.arrivingLabel}>Arriving</p>
                    <p className={styles.arriveTime}>
                      {formatDayMonth(
                        shipment.deliveredAt ?? shipment.estimatedDeliveryAt,
                      )}
                    </p>
                    <StatusBadge label={STATUS_LABELS[shipment.status]} />
                  </div>
                </div>
              </div>

              {/* ── Map card ── */}
              <div className={`${styles.mapOuter} ${styles.cardHover}`}>
                <svg
                  width="100%"
                  viewBox={`0 0 ${VBW} ${VBH}`}
                  preserveAspectRatio="xMidYMid meet"
                  style={{ display: "block" }}
                >
                  <defs>
                    <linearGradient
                      id="routeGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop
                        offset="50%"
                        stopColor={
                          isDark ? DPMNcoloring.lime : DPMNcoloring.pink
                        }
                      />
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
                  <rect
                    x="10"
                    y="8"
                    width={VBW - 20}
                    height={VBH - 16}
                    rx="10"
                    fill={tk.mapBg}
                  />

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
                      icon={
                        stop.key === "warehouse"
                          ? "warehouse"
                          : stop.key === "your_door"
                            ? "house"
                            : undefined
                      }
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
                    <circle
                      cx={0}
                      cy={0}
                      r={13}
                      fill="none"
                      stroke={tk.courierMarker}
                      strokeWidth="1.2"
                      opacity={0.3}
                    />
                    {/* Filled marker */}
                    <circle
                      cx={0}
                      cy={0}
                      r={9}
                      fill={tk.courierMarker}
                      filter="url(#glow)"
                    />
                    <circle
                      cx={0}
                      cy={0}
                      r={3.5}
                      fill={isDark ? "#0A0A0A" : "#FFFFFF"}
                    />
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
              <div className={`${styles.timelineCard} ${styles.cardHover}`}>
                {buildTimeline(shipment).map((step, i, arr) => (
                  <TimelineRow
                    key={i}
                    step={step}
                    isLast={i === arr.length - 1}
                  />
                ))}
              </div>

              {/* ── Bottom cards ── */}
              <div className={styles.bottomGrid}>
                {/* Courier card */}
                <div className={`${styles.courierCard} ${styles.cardHover}`}>
                  <p className={styles.cardLabel}>Courier</p>
                  <div className={styles.courierRow}>
                    <div className={styles.avatarRing}>
                      <div className={styles.courierAvatar}>
                        {shipment.courier.name.charAt(0)}
                      </div>
                    </div>
                    <div>
                      <p className={styles.courierName}>
                        {shipment.courier.name}
                      </p>
                      <div className={styles.courierMetaRow}>
                        <TruckMiniIcon color={tk.textMuted} />
                        <p className={styles.courierVehicle}>
                          {shipment.courier.vehicle}
                        </p>
                      </div>
                      <div className={styles.ratingRow}>
                        <StarIcon color={DPMNcoloring.gold} />
                        <span className={styles.ratingValue}>
                          {shipment.courier.rating.toFixed(2)}
                        </span>
                        <span className={styles.ratingCount}>
                          · {shipment.courier.deliveryCount} deliveries
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery window card */}
                <div className={`${styles.windowCard} ${styles.cardHover}`}>
                  <p className={styles.cardLabelWindow}>Delivery Window</p>

                  {/* Days callout */}
                  {shipment.status === "delivered" ? (
                    <div className={styles.deliveredBlock}>
                      <p className={styles.deliveredLabel}>Delivered</p>
                      <p className={styles.deliveredDate}>
                        {formatDateTime(shipment.deliveredAt!)}
                      </p>
                    </div>
                  ) : (
                    <div className={styles.daysAwayBlock}>
                      <span className={styles.daysAwayNumber}>
                        {daysAway(shipment.estimatedDeliveryAt)}
                      </span>
                      <div>
                        <p className={styles.daysAwayLabel}>days away</p>
                        <p className={styles.daysAwayDate}>
                          {formatDayMonth(shipment.estimatedDeliveryAt)}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Time window: so this window is derived as ±2h around that real timestamp rather than a fixed clock range unrelated to the actual date. */}
                  <div className={styles.windowPill}>
                    <ClockIcon color={tk.windowAccent} />
                    <div>
                      <p className={styles.windowPillTime}>
                        {formatDeliveryWindow(shipment.estimatedDeliveryAt)}
                      </p>
                      <p className={styles.windowPillSub}>
                        Estimated delivery window
                      </p>
                    </div>
                  </div>

                  {/* Address — no recipient-nickname field exists yet (that needs
                a User model, which doesn't exist in the backend yet; once it
                does, shipment.userId is already in the API response to look
                it up with). Just the real address for now. */}
                  <div className={styles.addressRow}>
                    <LocationIcon color={tk.textMuted} />
                    <div>
                      <p className={styles.addressLine1}>
                        {shipment.destinationAddress.line1}
                      </p>
                      <p className={styles.addressLine2}>
                        {shipment.destinationAddress.city},{" "}
                        {shipment.destinationAddress.state}{" "}
                        {shipment.destinationAddress.zip}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </BackgroundStickers>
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
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      {...rest}
      onError={handleError}
    />
  );
}

function CenteredMessage({ text }: { text: string }) {
  return <div className={styles.centeredMessage}>{text}</div>;
}

function StatusBadge({ label }: { label: string }) {
  return (
    <span className={styles.statusBadge}>
      <span className={`${styles.badgeDot} ${styles.blink}`} />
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
      <circle
        cx={x}
        cy={y}
        r={6}
        fill={tk.mapBg}
        stroke={tk.stopDot}
        strokeWidth="2"
      />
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

function TimelineRow({
  step,
  isLast,
}: {
  step: TimelineStep;
  isLast: boolean;
}) {
  const isActive = step.status === "active";
  const isDone = step.status === "done";
  const isPending = step.status === "pending";

  const rowClass = [
    styles.timelineRow,
    isLast && styles.timelineRowLast,
    isActive && styles.timelineRowActive,
  ]
    .filter(Boolean)
    .join(" ");

  const iconClass = [
    styles.stepIcon,
    isDone && styles.stepIconDone,
    isActive && styles.stepIconActive,
    isPending && styles.stepIconPending,
  ]
    .filter(Boolean)
    .join(" ");

  const titleClass = [
    styles.stepTitle,
    isDone && styles.stepTitleDone,
    isActive && styles.stepTitleActive,
    isPending && styles.stepTitlePending,
  ]
    .filter(Boolean)
    .join(" ");

  const metaClass = [styles.stepMeta, isActive && styles.stepMetaActive]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rowClass}>
      {/* Icon */}
      <div className={iconClass}>
        {isDone && (
          <svg width="13" height="11" viewBox="0 0 13 11" fill="none">
            <path
              d="M1.5 5.5L5 9L11.5 1.5"
              style={{ stroke: "var(--step-done-check)" }}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {isActive && <TruckIcon color="#FFFFFF" />}
        {isPending && <div className={styles.stepPendingDot} />}
      </div>

      <div className={styles.stepContent}>
        <p className={titleClass}>{step.title}</p>
        <p className={metaClass}>{step.meta}</p>
      </div>

      {isActive && (
        <div className={`${styles.stepActiveDot} ${styles.blink}`} />
      )}
    </div>
  );
}
