import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { DPMNcoloring } from "../../lib/dpmncoloring";
import styles from "./BackgroundStickers.module.css";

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
  { type: "bolt", color: DPMNcoloring.blue, x: "86%", y: "5%", rotate: -12, size: 54, delay: 0.5 },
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

// Wraps its children in the positioning context the sticker layer needs
// (position: relative + a full-viewport min-height), so any feature can drop
// this in as the outermost element of a page without having to remember to
// set that up itself.
export function BackgroundStickers({ isDark, children }: { isDark: boolean; children: ReactNode }) {
  return (
    <div className={styles.stickersWrap}>
      <div className={`absolute inset-0 pointer-events-none overflow-hidden ${styles.stickersLayer}`}>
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
      {children}
    </div>
  );
}
