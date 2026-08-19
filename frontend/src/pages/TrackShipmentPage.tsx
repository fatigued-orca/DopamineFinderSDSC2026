import { useState, useEffect, useMemo, type ImgHTMLAttributes } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useShipment } from "../hooks/useShipment";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { buildLoginPath } from "../lib/authRedirect";
import {
  generateStreetNetwork,
  assignRouteStops,
  buildRoutePath,
  pointAlongPath,
  roadPathD,
} from "../lib/streetNetwork";
import { pickMapDecoration } from "../lib/mapDecoration";
import { computeRouteProgress } from "../lib/shipmentProgress";
import { buildTimeline, type TimelineStep } from "../lib/timeline";
import { daysAway, formatDayMonth, formatDateTime, formatDeliveryWindow } from "../lib/format";
import type { ShipmentStatus } from "../types/shipment";
import styles from "./TrackShipmentPage.module.css";
import { Navbar } from "../components/Navbar";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { BoxIcon, ClockIcon, LocationIcon, TruckIcon, TruckMiniIcon, StarIcon } from "../components/icons";
import { DPMNcoloring } from "../lib/dpmncoloring";

// ── Map colors ────────────────────────────────────────────────────────────────
const MAP_COLORS = {
  mapBg: "#ffffff",
  terrainAccent: "#F2ECDC",
  landOpen: "#F2E6E3",
  roadColor: "#5c5b57",
  roofA: "#DFD6C4",
  roofB: "#DAD8D2",
  roofC: "#E2D8C0",
  treeDark: "#6FA85B",
  treeLight: "#A9D19A",
  routeLine: DPMNcoloring.blue,
  routeWidth: "1.5",
  courierMarker: DPMNcoloring.pink,
  courierRing: DPMNcoloring.pink,
  stopDot: DPMNcoloring.orange,
  stopLabel: "#6e6e73",
  windowAccent: DPMNcoloring.orange,
} as const;

type MapColors = typeof MAP_COLORS;

// ── Map viewBox ───────────────────────────────────────────────────────────────
// Map templates (lib/mapTemplates.ts) author their road/stop coordinates
// directly in this space, so any viewBox size works — this one is kept from
// the original design.
const VBW = 660;
const VBH = 190;

const STATUS_LABELS: Record<ShipmentStatus, string> = {
  order_placed: "Order placed",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
};

// ── TrackShipmentPage ────────────────────────────────────────────────────────
// Where the user clicked "Track" from — set as router location state by the
// callers in Profile/PurchaseHistory.tsx and OrderSummaryPage.tsx — so the
// back button here can return them to the right place instead of always
// going to one fixed page.
type TrackShipmentOrigin = { from: "profile" } | { from: "order-summary"; orderId?: string };

export function TrackShipmentPage() {
  const { trackingNumber } = useParams<{ trackingNumber: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isLoading: isUserLoading } = useCurrentUser();

  // The tracking endpoint requires a logged-in owner of the order, so a
  // logged-out visitor (typed/shared URL, expired session, etc.) gets sent
  // to log in and back rather than a raw 401. Withholding trackingNumber
  // until we know who's asking also avoids an unauthorized fetch firing
  // before the redirect happens.
  useEffect(() => {
    if (!isUserLoading && !user) {
      navigate(buildLoginPath(location.pathname, location.search), { replace: true });
    }
  }, [isUserLoading, user, navigate, location.pathname, location.search]);

  const { shipment, isLoading: isShipmentLoading, error } = useShipment(user ? trackingNumber : undefined);
  const isLoading = isUserLoading || (Boolean(user) && isShipmentLoading);

  const [pulse, setPulse] = useState(0);
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);

  const origin = location.state as TrackShipmentOrigin | null;
  const backTarget =
    origin?.from === "profile"
      ? "/profile"
      : origin?.from === "order-summary" && origin.orderId
        ? `/profile/purchase-history/${origin.orderId}`
        : null;
  const backLabel = origin?.from === "profile" ? "Back to profile" : "Back to order summary";

  // Purely decorative pulse-ring animation on the courier marker — unrelated
  // to real shipment data, so it keeps running regardless of loading state.
  useEffect(() => {
    const id = setInterval(() => setPulse((p) => (p + 0.04) % 1), 40);
    return () => clearInterval(id);
  }, []);

  const pulseR = 7 + pulse * 10;
  const pulseOp = (1 - pulse) * 0.5;

  // The street network + decoration flavor this shipment shows — both
  // deterministic from the tracking number, so they're stable across
  // reloads/polls without needing to store a choice anywhere. The backend's
  // own route x/y aren't used for drawing: positions come entirely from the
  // generated network's nodes, and the delivery route is a real shortest
  // path found through it (lib/streetNetwork.ts).
  const network = useMemo(() => generateStreetNetwork(shipment?.trackingNumber ?? ""), [shipment?.trackingNumber]);
  const decoration = useMemo(
    () => pickMapDecoration(shipment?.trackingNumber ?? ""),
    [shipment?.trackingNumber],
  );
  const stopNodeIds = useMemo(
    () => (shipment ? assignRouteStops(shipment.route, shipment.trackingNumber) : []),
    [shipment],
  );
  const stopPoints = useMemo(() => stopNodeIds.map((id) => network.nodes[id]), [stopNodeIds, network]);
  const routePath = useMemo(
    () => (stopNodeIds.length ? buildRoutePath(network, stopNodeIds) : { points: [], stopPointIndex: [] }),
    [network, stopNodeIds],
  );
  const routeD = useMemo(() => roadPathD(routePath.points), [routePath]);

  // Recomputed every render (the pulse-ring interval above already re-renders
  // every 40ms, so this naturally animates) — see lib/shipmentProgress.ts.
  const routeProgress = shipment ? computeRouteProgress(shipment.route, new Date()) : null;
  const courierPos =
    routeProgress && routePath.stopPointIndex.length
      ? pointAlongPath(
          routePath.points.slice(
            routePath.stopPointIndex[routeProgress.fromIndex],
            routePath.stopPointIndex[routeProgress.toIndex] + 1,
          ),
          routeProgress.fraction,
        )
      : { x: 0, y: 0 };

  return (
    <div className={styles.page}>
      <BackgroundStickers isDark={false} showSky hoverColor={hoveredCardColor}>
        <Navbar activeItem="Profile" />

        {/* ── PAGE CONTENT ── */}
        <main className={`${styles.main} dpmn-section`}>
          {backTarget && (
            <button type="button" className={styles.backLink} onClick={() => navigate(backTarget)}>
              <span aria-hidden="true">←</span>
              {backLabel}
            </button>
          )}

          {(isLoading || !user) && <CenteredMessage text="Loading shipment…" />}
          {!isLoading && user && (error || !shipment) && <CenteredMessage text={error ?? "Shipment not found."} />}
          {!isLoading && shipment && (
            <>
              {/* ── Header ── */}
              <div>
                <h1 className={`${styles.title} dpmn-page-title`}>Track Your Order</h1>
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
                        <BoxIcon color="#6e6e73" size={28} />
                      )}
                    </div>

                    {/* Title + meta */}
                    <div className={styles.titleMeta}>
                      <p className={styles.orderNumber}>Tracking #{shipment.trackingNumber}</p>
                      <p className={styles.productName}>{shipment.productName}</p>
                      <p className={styles.placedDate}>Placed {formatDayMonth(shipment.placedAt)}</p>
                    </div>
                  </div>

                  {/* Arrival info */}
                  <div className={styles.hdrArrival}>
                    <p className={styles.arrivingLabel}>Arriving</p>
                    <p className={styles.arriveTime}>
                      {formatDayMonth(shipment.deliveredAt ?? shipment.estimatedDeliveryAt)}
                    </p>
                    <StatusBadge label={STATUS_LABELS[shipment.status]} />
                  </div>
                </div>
              </div>

              {/* ── Map card ── */}
              <div
                className={`${styles.mapOuter} dpmn-card dpmn-card-interactive dpmn-card-pink`}
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.pink)}
                onMouseLeave={() => setHoveredCardColor(null)}
              >
                <svg
                  width="100%"
                  viewBox={`0 0 ${VBW} ${VBH}`}
                  preserveAspectRatio="xMidYMid meet"
                  style={{ display: "block" }}
                >
                  <defs>
                    <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="50%" stopColor={DPMNcoloring.pink} />
                      <stop offset="100%" stopColor={DPMNcoloring.orange} />
                    </linearGradient>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <clipPath id="mapClip">
                      <rect x="10" y="8" width={VBW - 20} height={VBH - 16} rx="10" />
                    </clipPath>
                    <filter id="grain" x="-10%" y="-10%" width="120%" height="120%">
                      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
                      <feColorMatrix in="noise" type="saturate" values="0" />
                    </filter>
                    <radialGradient id="mapVignette" cx="50%" cy="50%" r="75%">
                      <stop offset="55%" stopColor="#1a1a1a" stopOpacity="0" />
                      <stop offset="100%" stopColor="#1a1a1a" stopOpacity="0.05" />
                    </radialGradient>
                  </defs>

                  {/* Map bg */}
                  <rect x="10" y="8" width={VBW - 20} height={VBH - 16} rx="10" fill={MAP_COLORS.mapBg} />
                  <g clipPath="url(#mapClip)">
                    {/* Terrain variation patches */}
                    {decoration.terrainPatches.map((patch, i) => (
                      <path key={i} d={patch.d} fill={MAP_COLORS[patch.tone]} fillOpacity={patch.opacity} />
                    ))}

                    {/* Every generated street — texture only, distinct from the dashed
                  delivery route below, which traces a real path through this same graph */}
                    {network.edges.map((edge, i) => {
                      const a = network.nodes[edge.a];
                      const b = network.nodes[edge.b];
                      return (
                        <line
                          key={i}
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={MAP_COLORS.roadColor}
                          strokeWidth="2"
                          strokeLinecap="round"
                          opacity="0.35"
                        />
                      );
                    })}

                    {/* Rooftop clusters — small, irregularly rotated, muted earth tones */}
                    {decoration.rooftops.map((r, i) => (
                      <rect
                        key={i}
                        x={r.x}
                        y={r.y}
                        width={r.w}
                        height={r.h}
                        rx="2"
                        fill={MAP_COLORS[r.tone]}
                        fillOpacity="0.5"
                        transform={`rotate(${r.rot} ${r.x + r.w / 2} ${r.y + r.h / 2})`}
                      />
                    ))}

                    {/* Tree canopy clusters — overlapping soft blobs, not a single ellipse */}
                    {decoration.treeClusters.map((cluster, ci) =>
                      cluster.map((t, ti) => (
                        <circle
                          key={`${ci}-${ti}`}
                          cx={t.cx}
                          cy={t.cy}
                          r={t.r}
                          fill={t.tone === "dark" ? MAP_COLORS.treeDark : MAP_COLORS.treeLight}
                          fillOpacity="0.45"
                        />
                      )),
                    )}
                    
                    <rect
                      x="10"
                      y="8"
                      width={VBW - 20}
                      height={VBH - 16}
                      filter="url(#grain)"
                      opacity="0.05"
                      style={{ mixBlendMode: "overlay" }}
                    />
                    <rect x="10" y="8" width={VBW - 20} height={VBH - 16} fill="url(#mapVignette)" />
                  </g>

                  {/* Route glow layer — the shortest path actually found through the
                generated street network, stop to stop (lib/streetNetwork.ts) */}
                  <path
                    d={routeD}
                    fill="none"
                    stroke={MAP_COLORS.routeLine}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.15"
                  />
                  {/* Route main — gradient */}
                  <path
                    d={routeD}
                    fill="none"
                    stroke="url(#routeGrad)"
                    strokeWidth={MAP_COLORS.routeWidth}
                    strokeDasharray="5 4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Stop nodes — however many stops this shipment's route has (6-8),
                mapped onto real intersections of the generated street network
                (lib/streetNetwork.ts) */}
                  {shipment.route.map((stop, i) => (
                    <StopNode
                      key={stop.key}
                      x={stopPoints[i].x}
                      y={stopPoints[i].y}
                      label={stop.label}
                      labelPos={stop.key === "your_door" ? "below" : i % 2 === 0 ? "below" : "above"}
                      tk={MAP_COLORS}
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
                      stroke={MAP_COLORS.courierRing}
                      strokeWidth="1.2"
                      opacity={pulseOp}
                    />
                    {/* Inner ring */}
                    <circle
                      cx={0}
                      cy={0}
                      r={9}
                      fill="none"
                      stroke={MAP_COLORS.courierMarker}
                      strokeWidth="1.2"
                      opacity={0.3}
                    />
                    {/* Filled marker */}
                    <circle cx={0} cy={0} r={6} fill={MAP_COLORS.courierMarker} filter="url(#glow)" />
                    <circle cx={0} cy={0} r={2.3} fill="#FFFFFF" />
                    <text
                      x={0}
                      y={-14}
                      textAnchor="middle"
                      fill={MAP_COLORS.courierMarker}
                      fontSize="10"
                      fontFamily="'Inter',sans-serif"
                      fontWeight="700"
                    >
                      Courier · current
                    </text>
                  </g>
                </svg>
              </div>

              {/* ── Timeline + bottom cards row ── */}
              <div className={styles.tripleGrid}>
              {/* ── Timeline ── */}
              <div
                className={`${styles.timelineCard} dpmn-card dpmn-card-playful dpmn-card-gold card-4`}
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.gold)}
                onMouseLeave={() => setHoveredCardColor(null)}
              >
                {buildTimeline(shipment).map((step, i, arr) => (
                  <TimelineRow key={i} step={step} isLast={i === arr.length - 1} />
                ))}
              </div>

                {/* Courier card */}
                <div
                  className="dpmn-card dpmn-card-padded dpmn-card-playful dpmn-card-orange"
                  onMouseEnter={() => setHoveredCardColor(DPMNcoloring.orange)}
                  onMouseLeave={() => setHoveredCardColor(null)}
                >
                  <p className={styles.cardLabel}>Courier</p>
                  <div className={styles.courierRow}>
                    <div className={styles.avatarRing}>
                      <div className={styles.courierAvatar}>{shipment.courier.name.charAt(0)}</div>
                    </div>
                    <div>
                      <p className={styles.courierName}>{shipment.courier.name}</p>
                      <div className={styles.courierMetaRow}>
                        <TruckMiniIcon color="#6e6e73" />
                        <p className={styles.courierVehicle}>{shipment.courier.vehicle}</p>
                      </div>
                      <div className={styles.ratingRow}>
                        <StarIcon color={DPMNcoloring.gold} />
                        <span className={styles.ratingValue}>{shipment.courier.rating.toFixed(2)}</span>
                        <span className={styles.ratingCount}>· {shipment.courier.deliveryCount} deliveries</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery window card */}
                <div
                  className="dpmn-card dpmn-card-padded dpmn-card-playful card-3 dpmn-card-lime"
                  onMouseEnter={() => setHoveredCardColor(DPMNcoloring.lime)}
                  onMouseLeave={() => setHoveredCardColor(null)}
                >
                  <p className={styles.cardLabelWindow}>Delivery Window</p>

                  {/* Days callout */}
                  {shipment.status === "delivered" ? (
                    <div className={styles.deliveredBlock}>
                      <p className={styles.deliveredLabel}>Delivered</p>
                      <p className={styles.deliveredDate}>{formatDateTime(shipment.deliveredAt!)}</p>
                    </div>
                  ) : (
                    <div className={styles.daysAwayBlock}>
                      <span className={styles.daysAwayNumber}>{daysAway(shipment.estimatedDeliveryAt)}</span>
                      <div>
                        <p className={styles.daysAwayLabel}>days away</p>
                        <p className={styles.daysAwayDate}>{formatDayMonth(shipment.estimatedDeliveryAt)}</p>
                      </div>
                    </div>
                  )}

                  {/* Time window: so this window is derived as ±2h around that real timestamp rather than a fixed clock range unrelated to the actual date. */}
                  <div className={`${styles.windowPill} dpmn-background-gold dpmn-border-gold`}>
                    <ClockIcon color={MAP_COLORS.windowAccent} />
                    <div>
                      <p className={styles.windowPillTime}>{formatDeliveryWindow(shipment.estimatedDeliveryAt)}</p>
                      <p className={styles.windowPillSub}>Estimated delivery window</p>
                    </div>
                  </div>

                  {/* Address — no recipient-nickname field exists yet (that needs
                a User model, which doesn't exist in the backend yet, and a
                shipment carries no userId to look one up with). Just the
                real address for now. */}
                  <div className={styles.addressRow}>
                    <LocationIcon color="#6e6e73" />
                    <div>
                      <p className={styles.addressLine1}>{shipment.destinationAddress.line1}</p>
                      <p className={styles.addressLine2}>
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
    <img src={src} alt={alt} className={className} style={style} {...rest} onError={handleError} />
  );
}

function CenteredMessage({ text }: { text: string }) {
  return <div className={styles.centeredMessage}>{text}</div>;
}

function StatusBadge({ label }: { label: string }) {
  return (
    <span className="dpmn-badge dpmn-badge-success" style={{ marginTop: 7 }}>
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
  tk: MapColors;
  icon?: "warehouse" | "house";
}) {
  const lOff = 14;
  const ly = labelPos === "above" ? y - lOff : y + lOff + 3;

  if (icon === "house") {
    const s = 0.7;
    return (
      <g>
        <g transform={`translate(${x - 11 * s}, ${y - 13 * s}) scale(${s})`}>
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
      <circle cx={x} cy={y} r={4.5} fill={tk.mapBg} stroke={tk.stopDot} strokeWidth="1.5" />
      <circle cx={x} cy={y} r={1.8} fill={tk.stopDot} />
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

function TimelineRow({ step, isLast }: { step: TimelineStep; isLast: boolean }) {
  const isActive = step.status === "active";
  const isDone = step.status === "done";
  const isPending = step.status === "pending";

  const rowClass = [styles.timelineRow, isLast && styles.timelineRowLast, isActive && styles.timelineRowActive]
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

  const metaClass = [styles.stepMeta, isActive && styles.stepMetaActive].filter(Boolean).join(" ");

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

      {isActive && <div className={`${styles.stepActiveDot} ${styles.blink}`} />}
    </div>
  );
}
