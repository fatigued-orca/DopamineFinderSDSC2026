import type { CSSProperties, ReactNode } from "react";
import type { LeagueTier } from "../types/leaderboard";
import styles from "./LeagueProgression.module.css";

// CSS custom properties aren't part of the standard CSSProperties type, so
// this narrow extension lets us pass --current-tier-glow through inline
// style without an `any` cast.
type NodeStyle = CSSProperties & { "--current-tier-glow"?: string };

const TIER_ORDER: LeagueTier[] = ["Bronze", "Silver", "Gold", "Platinum", "Emerald"];

// Rich gradient fill per tier (past/current nodes), kept in the same color
// families as the dpmn-badge-* tones used elsewhere on the leaderboard
// (warning / neutral / highlight / info / success) so the track still reads
// as part of the same system — just with more depth.
const TIER_GRADIENT: Record<LeagueTier, string> = {
  Bronze: "linear-gradient(135deg, #ffb347 0%, #ff7d00 65%, #d96400 100%)",
  Silver: "linear-gradient(135deg, #f1f3f5 0%, #b0b7bd 65%, #82898f 100%)",
  Gold: "linear-gradient(135deg, #fff176 0%, #ffdd00 65%, #e0b800 100%)",
  Platinum: "linear-gradient(135deg, #8fe9ff 0%, #01befe 65%, #0090c2 100%)",
  Emerald: "linear-gradient(135deg, #d4ff6a 0%, #adff02 55%, #5c9c00 100%)",
};

// Solid glow color used by the softPulse keyframes on the current tier —
// same hue family as the gradient above, just flattened to one rgba value.
const TIER_GLOW: Record<LeagueTier, string> = {
  Bronze: "rgba(255, 125, 0, 0.55)",
  Silver: "rgba(154, 160, 166, 0.55)",
  Gold: "rgba(255, 221, 0, 0.55)",
  Platinum: "rgba(1, 190, 254, 0.55)",
  Emerald: "rgba(130, 237, 0, 0.55)",
};

type TierStatus = "past" | "current" | "future";

interface LeagueProgressionProps {
  currentTier: LeagueTier;
}

// Horizontal 5-tier progress track (Bronze -> Emerald). Purely presentational —
// it just reflects where `currentTier` sits in TIER_ORDER, no fetching here.
export function LeagueProgression({ currentTier }: LeagueProgressionProps) {
  const currentIndex = TIER_ORDER.indexOf(currentTier);

  return (
    <div className={styles.track} role="list" aria-label="League progression">
      {TIER_ORDER.map((tier, index) => {
        const status: TierStatus = index < currentIndex ? "past" : index === currentIndex ? "current" : "future";

        return (
          <div className={styles.stepWrapper} key={tier}>
            <div className={styles.step} role="listitem" aria-current={status === "current" ? "step" : undefined}>
              <span
                className={`${styles.node} ${styles[status]}`}
                style={
                  status === "future"
                    ? undefined
                    : ({
                        background: TIER_GRADIENT[tier],
                        // Consumed by the softPulse keyframes below.
                        "--current-tier-glow": TIER_GLOW[tier],
                      } as NodeStyle)
                }
                title={`${tier} League${status === "current" ? " (your current league)" : ""}`}
              >
                {status === "future" ? <LockIcon /> : <TierIcon tier={tier} />}
              </span>
              <span className={`dpmn-supporting-text ${styles.label} ${status === "current" ? styles.currentLabel : ""}`}>
                {tier}
              </span>
            </div>

            {index < TIER_ORDER.length - 1 && (
              <span
                className={`${styles.connector} ${index < currentIndex ? styles.connectorPast : ""}`}
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// Simple, escalating-prestige inline SVG per tier — no icon library, just
// hand-rolled shapes drawn in white so the rich gradient behind them reads
// through as the "color" of the icon.
function TierIcon({ tier }: { tier: LeagueTier }) {
  const icons: Record<LeagueTier, ReactNode> = {
    Bronze: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="6.5" fill="rgba(255,255,255,0.92)" />
        <circle cx="12" cy="12" r="6.5" stroke="rgba(0,0,0,0.15)" strokeWidth="1" />
      </svg>
    ),
    Silver: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.2 18.5 6v5.2c0 4.6-3 7.7-6.5 8.6-3.5-.9-6.5-4-6.5-8.6V6z"
          fill="rgba(255,255,255,0.92)"
          stroke="rgba(0,0,0,0.15)"
          strokeWidth="0.75"
        />
      </svg>
    ),
    Gold: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="m12 3 2.47 5.13 5.53.62-4.1 3.87 1.13 5.5L12 15.4l-5.03 2.72 1.13-5.5-4.1-3.87 5.53-.62z"
          fill="rgba(255,255,255,0.92)"
          stroke="rgba(0,0,0,0.15)"
          strokeWidth="0.75"
        />
      </svg>
    ),
    Platinum: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6.2 3.5h11.6l3.2 5.3-9 11.7-9-11.7z"
          fill="rgba(255,255,255,0.92)"
          stroke="rgba(0,0,0,0.15)"
          strokeWidth="0.75"
        />
      </svg>
    ),
    Emerald: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 18.5h16L19 9.5l-3.8 3.6L12 6.5l-3.2 6.6L5 9.5z"
          fill="rgba(255,255,255,0.92)"
          stroke="rgba(0,0,0,0.15)"
          strokeWidth="0.75"
        />
      </svg>
    ),
  };

  return icons[tier];
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="6" y="10.5" width="12" height="9" rx="1.75" fill="rgba(255,255,255,0.8)" />
      <path
        d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"
        stroke="rgba(255,255,255,0.8)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
