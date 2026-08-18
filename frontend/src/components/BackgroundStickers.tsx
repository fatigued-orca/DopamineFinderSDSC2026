import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { DPMNcoloring } from "../lib/dpmncoloring";
import cloudImg from "../assets/cloud.png";
import styles from "./BackgroundStickers.module.css";

// ─── Drifting clouds ───────────────────────────────────────────────────────────
interface CloudConfig {
  x: string;
  y: string;
  width: number;
  opacity: number;
  duration: number;
  delay: number;
  drift: number;
}

const SKY_BASE_COLOR = "#8ecbfa";

// Color cast for the "white" sky patches — pure white (#ffffff) keeps them
// neutral; any other hex gives the whole sky a subtle color tint.
const SKY_PATCH_TINT = "#ffffff96";

function skyBackground(baseColor: string): string {
  const patch = (opacity: number) => `color-mix(in srgb, ${SKY_PATCH_TINT} ${opacity * 100}%, transparent)`;
  return [
    `radial-gradient(circle at 8% 82%, ${patch(0.85)} 0%, transparent 28%)`,
    `radial-gradient(circle at 12% 18%, ${patch(0.95)} 0%, transparent 26%)`,
    `radial-gradient(circle at 42% 55%, ${patch(0.8)} 0%, transparent 30%)`,
    `radial-gradient(circle at 60% 90%, ${patch(0.75)} 0%, transparent 32%)`,
    `radial-gradient(circle at 68% 10%, ${patch(0.9)} 0%, transparent 22%)`,
    `radial-gradient(circle at 88% 62%, ${patch(0.85)} 0%, transparent 26%)`,
    baseColor,
  ].join(", ");
}

// CLOUD_TINT_STRENGTH (0–1) controls how strong the tint reads: 0 is
// invisible (original grayscale), 1 fully hides the shading under a flat fill.
// CLOUD_TINT_DEFAULT is used when nothing is hovered; while a card is
// hovered the clouds tint to that card's color instead (see `hoverColor`).
const CLOUD_TINT_DEFAULT = "#ffffffd7";
const CLOUD_TINT_STRENGTH = 0.7;

const CLOUDS: CloudConfig[] = [
  { x: "22%", y: "8%", width: 260, opacity: 0.55, duration: 15, delay: 0, drift: 18 },
  { x: "82%", y: "18%", width: 260, opacity: 0.55, duration: 15, delay: 0, drift: 18 },
  { x: "55%", y: "28%", width: 260, opacity: 0.55, duration: 15, delay: 0, drift: 18 },
  { x: "5%", y: "30%", width: 260, opacity: 0.55, duration: 15, delay: 0, drift: 18 },
  { x: "12%", y: "50%", width: 260, opacity: 0.55, duration: 15, delay: 0, drift: 18 },
  { x: "28%", y: "74%", width: 400, opacity: 0.7, duration: 19, delay: 2, drift: 26 },
  { x: "58%", y: "60%", width: 300, opacity: 0.5, duration: 16, delay: 1, drift: 20 },
  { x: "76%", y: "80%", width: 340, opacity: 0.65, duration: 21, delay: 3.5, drift: 24 },
  { x: "5%", y: "85%", width: 220, opacity: 0.45, duration: 13, delay: 4.5, drift: 15 },
];

// ─── Sticker styling ───────────────────────────────────────────────────────
const OUTLINE_COLOR = "#ffffff";

function Sticker({
  d,
  viewBox,
  size,
  color,
  outlineColor,
  strokeWidth,
  highlight,
}: {
  d: string;
  viewBox: string;
  size: number;
  color: string;
  outlineColor: string;
  strokeWidth: number;
  highlight: { cx: number; cy: number; rx: number; ry: number; rotate?: number };
}) {
  const clipId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.3))" }}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={color} />
      <g clipPath={`url(#${clipId})`}>
        <ellipse
          cx={highlight.cx}
          cy={highlight.cy}
          rx={highlight.rx}
          ry={highlight.ry}
          fill="#fff"
          fillOpacity={0.55}
          transform={highlight.rotate ? `rotate(${highlight.rotate} ${highlight.cx} ${highlight.cy})` : undefined}
        />
      </g>
      <path
        d={d}
        fill="none"
        stroke={outlineColor}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        style={{ transition: "stroke 0.35s ease" }}
      />
    </svg>
  );
}

function Sparkle({ color, size, outlineColor }: { color: string; size: number; outlineColor: string }) {
  return (
    <Sticker
      d="M0,-22 C1.5,-3 3,-1.5 22,0 C3,1.5 1.5,3 0,22 C-1.5,3 -3,1.5 -22,0 C-3,-1.5 -1.5,-3 0,-22Z"
      viewBox="-24 -24 48 48"
      size={size}
      color={color}
      outlineColor={outlineColor}
      strokeWidth={2.5}
      highlight={{ cx: -5, cy: -8, rx: 4, ry: 2.2, rotate: -30 }}
    />
  );
}

function Bolt({ color, size, outlineColor }: { color: string; size: number; outlineColor: string }) {
  return (
    <Sticker
      d="M6,-20 L-8,2 L0,2 L-6,20 L12,0 L4,0 L14,-20Z"
      viewBox="-14 -22 28 44"
      size={size}
      color={color}
      outlineColor={outlineColor}
      strokeWidth={2.5}
      highlight={{ cx: -1, cy: -13, rx: 3, ry: 5, rotate: -12 }}
    />
  );
}

function StarSvg({ color, size, outlineColor }: { color: string; size: number; outlineColor: string }) {
  return (
    <Sticker
      d="M0,-18 L3.8,-5.9 L17.1,-5.9 L6.5,2.3 L10.6,15.3 L0,8.1 L-10.6,15.3 L-6.5,2.3 L-17.1,-5.9 L-3.8,-5.9Z"
      viewBox="-22 -22 44 44"
      size={size}
      color={color}
      outlineColor={outlineColor}
      strokeWidth={3.5}
      highlight={{ cx: -3, cy: -8, rx: 3.5, ry: 2, rotate: -20 }}
    />
  );
}

function Flower({ color, size, outlineColor }: { color: string; size: number; outlineColor: string }) {
  const clipId = useId();
  const outline = outlineColor;
  return (
    <svg
      width={size}
      height={size}
      viewBox="-20 -20 40 40"
      fill="none"
      style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.3))" }}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="0" cy="0" r="16" />
        </clipPath>
      </defs>
      {[0, 72, 144, 216, 288].map((deg, i) => {
        const r = (deg * Math.PI) / 180;
        const cx = Math.cos(r) * 9;
        const cy = Math.sin(r) * 9;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r="7" fill={color} />
            <circle
              cx={cx}
              cy={cy}
              r="7"
              fill="none"
              stroke={outline}
              strokeWidth="3"
              style={{ transition: "stroke 0.35s ease" }}
            />
          </g>
        );
      })}
      <g clipPath={`url(#${clipId})`}>
        <ellipse cx="-4" cy="-11" rx="4" ry="2" fill="#fff" fillOpacity={0.5} transform="rotate(-25 -4 -11)" />
      </g>
      <circle cx="0" cy="0" r="5" fill="#fff" />
      <circle
        cx="0"
        cy="0"
        r="5"
        fill="none"
        stroke={outline}
        strokeWidth="2"
        style={{ transition: "stroke 0.35s ease" }}
      />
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
  // Edges
  { type: "sparkle", color: DPMNcoloring.pink, x: "7%", y: "7%", rotate: 15, size: 64, delay: 0 },
  { type: "bolt", color: DPMNcoloring.blue, x: "86%", y: "5%", rotate: -12, size: 54, delay: 0.5 },
  { type: "star", color: DPMNcoloring.lime, x: "12%", y: "46%", rotate: 8, size: 38, delay: 1.0 },
  { type: "sparkle", color: "#01BEFE", x: "82%", y: "60%", rotate: -18, size: 40, delay: 0.7 },
  { type: "bolt", color: DPMNcoloring.violet, x: "13%", y: "83%", rotate: 22, size: 50, delay: 0.3 },
  { type: "flower", color: DPMNcoloring.orange, x: "92%", y: "88%", rotate: -5, size: 24, delay: 0.9 },
  { type: "sparkle", color: DPMNcoloring.pink, x: "93%", y: "40%", rotate: 10, size: 54, delay: 0.4 },
  { type: "bolt", color: DPMNcoloring.orange, x: "1%", y: "23%", rotate: -8, size: 58, delay: 1.2 },
  { type: "star", color: "#01BEFE", x: "46%", y: "1%", rotate: 20, size: 42, delay: 0.6 },
  { type: "flower", color: DPMNcoloring.violet, x: "80%", y: "22%", rotate: -5, size: 38, delay: 0.8 },
  { type: "sparkle", color: DPMNcoloring.lime, x: "55%", y: "88%", rotate: 12, size: 46, delay: 0.2 },
  { type: "star", color: DPMNcoloring.orange, x: "3%", y: "70%", rotate: -10, size: 40, delay: 1.4 },
  // Middle of the page, so stickers scatter across the whole layout instead of just the edges
  { type: "star", color: DPMNcoloring.blue, x: "35%", y: "12%", rotate: -15, size: 30, delay: 1.6 },
  { type: "sparkle", color: DPMNcoloring.gold, x: "62%", y: "8%", rotate: 8, size: 36, delay: 0.5 },
  { type: "flower", color: DPMNcoloring.pink, x: "48%", y: "30%", rotate: 10, size: 26, delay: 1.1 },
  { type: "bolt", color: DPMNcoloring.lime, x: "68%", y: "42%", rotate: -20, size: 34, delay: 1.8 },
  { type: "star", color: DPMNcoloring.violet, x: "30%", y: "55%", rotate: 18, size: 32, delay: 0.9 },
  { type: "sparkle", color: DPMNcoloring.blue, x: "42%", y: "68%", rotate: -10, size: 38, delay: 2.0 },
  { type: "flower", color: DPMNcoloring.gold, x: "65%", y: "72%", rotate: -8, size: 22, delay: 0.4 },
  { type: "bolt", color: DPMNcoloring.pink, x: "38%", y: "92%", rotate: 14, size: 40, delay: 1.3 },
  { type: "star", color: DPMNcoloring.lime, x: "58%", y: "30%", rotate: -6, size: 28, delay: 1.5 },
  { type: "sparkle", color: DPMNcoloring.orange, x: "24%", y: "60%", rotate: 20, size: 30, delay: 0.7 },
  { type: "flower", color: DPMNcoloring.blue, x: "50%", y: "50%", rotate: 5, size: 20, delay: 2.2 },
  { type: "bolt", color: DPMNcoloring.violet, x: "72%", y: "58%", rotate: -18, size: 36, delay: 1.0 },
];

function StickerEl({
  type,
  color,
  size,
  outlineColor,
}: {
  type: StickerType;
  color: string;
  size: number;
  outlineColor: string;
}) {
  if (type === "sparkle") return <Sparkle color={color} size={size} outlineColor={outlineColor} />;
  if (type === "bolt") return <Bolt color={color} size={size} outlineColor={outlineColor} />;
  if (type === "flower") return <Flower color={color} size={size} outlineColor={outlineColor} />;
  return <StarSvg color={color} size={size} outlineColor={outlineColor} />;
}

// Bundles the whole decorative backdrop so any page can get all three just by wrapping its content.
// The sky and clouds are on by default; pages that manage their own background, can pass `showSky={false}` to opt out.
//
// The cloud layer is always position:fixed, so it never drifts vertically
// while scrolling (same as it looks on Profile/Games/Friends) — it's pinned
// to the viewport, not to the page. `mode` only controls when it's allowed
// to render:
//  - "fixed" (default): rendered for as long as this component stays
//    mounted — correct when a page wraps its entire body in
//    BackgroundStickers (Profile, Games, Friends), so there's nothing
//    above/below it for the clouds to bleed onto.
//  - "scoped": rendered only while this section is actually on screen
//    (tracked via IntersectionObserver on the wrapper). Since position:fixed
//    ignores an ancestor's `overflow: hidden` — only `absolute` content gets
//    clipped that way — simply clipping wouldn't stop the clouds from
//    covering whatever sits above/below this component, so visibility is
//    toggled instead (e.g. LandingPage, where the clouds must stay off the
//    hero/navbar above and the footer below).
export function BackgroundStickers({
  isDark,
  showSky = true,
  hoverColor,
  mode = "fixed",
  children,
}: {
  isDark: boolean;
  showSky?: boolean;
  hoverColor?: string | null;
  mode?: "fixed" | "scoped";
  children: ReactNode;
}) {
  const skyStyle = showSky ? { background: skyBackground(SKY_BASE_COLOR) } : undefined;
  const cloudTint = hoverColor ?? CLOUD_TINT_DEFAULT;

  // In "scoped" mode the cloud layer is still position:fixed (so it never
  // drifts vertically while scrolling), but it must only ever be visible
  // through this section's own footprint — not bleed onto whatever's
  // above/below it. A boolean "is this section in the viewport at all"
  // isn't tight enough: during the scroll frames where this section only
  // partially overlaps the viewport, the sibling content sharing that same
  // frame (hero above, footer below) would still show clouds behind it.
  // So instead we track this wrapper's live on-screen rect and clip-path
  // the fixed cloud layer to exactly that rect every frame.
  const wrapRef = useRef<HTMLDivElement>(null);
  const [clipPath, setClipPath] = useState<string | undefined>(mode === "scoped" ? "inset(100%)" : undefined);

  useEffect(() => {
    if (mode !== "scoped") return;
    const el = wrapRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const top = Math.max(0, rect.top);
      const right = Math.max(0, window.innerWidth - rect.right);
      const bottom = Math.max(0, window.innerHeight - rect.bottom);
      const left = Math.max(0, rect.left);
      setClipPath(`inset(${top}px ${right}px ${bottom}px ${left}px)`);
    };
    const onScrollOrResize = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [mode]);

  return (
    <div
      ref={wrapRef}
      className={`${styles.stickersWrap} ${mode === "scoped" ? styles.scoped : styles.fixedFill}`}
      style={skyStyle}
    >
      <div
        className="pointer-events-none overflow-hidden"
        style={{ position: "fixed", inset: 0, clipPath }}
      >
        {CLOUDS.map((c, i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{ left: c.x, top: c.y, width: c.width, opacity: isDark ? c.opacity * 0.35 : c.opacity }}
            animate={{ x: [0, c.drift, 0, -c.drift, 0] }}
            transition={{ duration: c.duration, repeat: Infinity, ease: "easeInOut", delay: c.delay }}
          >
            <div style={{ position: "relative", width: "100%" }}>
              <img src={cloudImg} alt="" style={{ width: "100%", display: "block" }} />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: cloudTint,
                  opacity: CLOUD_TINT_STRENGTH,
                  transition: "background-color 0.35s ease",
                  maskImage: `url(${cloudImg})`,
                  WebkitMaskImage: `url(${cloudImg})`,
                  maskSize: "100% 100%",
                  WebkitMaskSize: "100% 100%",
                  maskRepeat: "no-repeat",
                  WebkitMaskRepeat: "no-repeat",
                }}
              />
            </div>
          </motion.div>
        ))}
      </div>
      <div className={`absolute inset-0 pointer-events-none overflow-hidden ${styles.stickersLayer}`}>
        {STICKERS.map((s, i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{ left: s.x, top: s.y, rotate: s.rotate, opacity: isDark ? 0.22 : 0.78 }}
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3.2 + s.delay * 0.5, repeat: Infinity, ease: "easeInOut", delay: s.delay }}
          >
            <StickerEl type={s.type} color={s.color} size={s.size} outlineColor={OUTLINE_COLOR} />
          </motion.div>
        ))}
      </div>
      {children}
    </div>
  );
}
