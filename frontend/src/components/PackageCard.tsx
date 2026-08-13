import { useEffect, useState } from "react";
import type { PackageClaimView } from "../types/packageClaim";
import { DPMNcoloring } from "../lib/dpmncoloring";
import { formatCountdown } from "../lib/pacificCountdown";
import { BoxIcon, CheckCircleIcon, ClockIcon, GiftIcon, XCircleIcon, ZapIcon } from "./icons";
import styles from "./PackageCard.module.css";

const URGENT_THRESHOLD_MS = 6 * 60 * 60 * 1000;

function formatRelative(iso: string): string {
  const diffHours = (Date.now() - new Date(iso).getTime()) / 3_600_000;
  if (diffHours < 1) return "just now";
  if (diffHours < 24) return `${Math.floor(diffHours)}h ago`;
  return `${Math.floor(diffHours / 24)}d ago`;
}

interface PackageCardProps {
  pkg: PackageClaimView;
  onClaim: (shipmentId: string) => void;
  onHover?: (color: string | null) => void;
}

export function PackageCard({ pkg, onClaim, onHover }: PackageCardProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (pkg.status !== "claimable") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [pkg.status]);

  const deadline = new Date(pkg.claimWindowExpiresAt).getTime();
  const msLeft = deadline - now;
  const urgent = pkg.status === "claimable" && msLeft < URGENT_THRESHOLD_MS;

  const accentColor = pkg.isGift
    ? DPMNcoloring.pink
    : pkg.status === "claimable"
      ? DPMNcoloring.gold
      : pkg.status === "claimed"
        ? DPMNcoloring.lime
        : DPMNcoloring.blue;

  // Same border+shadow app.css already defines per color (.dpmn-card-pink,
  // .dpmn-card-gold, etc.) instead of re-deriving "2px solid + 4px 4px 0"
  // from the raw hex above.
  const accentClass = pkg.isGift
    ? "dpmn-card-pink"
    : pkg.status === "claimable"
      ? "dpmn-card-gold"
      : pkg.status === "claimed"
        ? "dpmn-card-lime"
        : "dpmn-card-blue";

  return (
    <div
      className={`${styles.card} dpmn-card-interactive ${accentClass} ${pkg.status === "expired" ? styles.expired : ""}`}
      onMouseEnter={() => onHover?.(accentColor)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className={`${styles.body} dpmn-card-padded`}>
        <div className={styles.topRow}>
          <div className={`${styles.thumb} ${pkg.status === "expired" ? styles.thumbExpired : ""}`}>
            {pkg.productImageURL ? (
              <img src={pkg.productImageURL} alt={pkg.productName} />
            ) : (
              <BoxIcon color="var(--muted-foreground)" size={28} />
            )}
          </div>

          <div className={styles.info}>
            <div className={styles.titleRow}>
              <h4 className={pkg.status === "expired" ? styles.titleExpired : undefined}>{pkg.productName}</h4>

              {pkg.status === "claimable" &&
                (pkg.isGift ? (
                  <span className="dpmn-badge dpmn-badge-pink">
                    <GiftIcon color="currentColor" size={11} /> Gift
                  </span>
                ) : (
                  <span className="dpmn-badge dpmn-badge-warning">
                    <ClockIcon color="currentColor" size={11} /> {urgent ? "Urgent" : "Ready"}
                  </span>
                ))}
              {pkg.status === "claimed" && (
                <span className="dpmn-badge dpmn-badge-success">
                  <CheckCircleIcon color="currentColor" size={11} /> {pkg.isGift ? "Gift Claimed" : "Claimed"}
                </span>
              )}
              {pkg.status === "expired" && (
                <span className="dpmn-badge dpmn-badge-neutral">
                  <XCircleIcon color="currentColor" size={11} /> Expired
                </span>
              )}
            </div>
          </div>
        </div>

        <div className={styles.meta}>
          <p className="dpmn-supporting-text dpmn-mono">Order #{pkg.orderId}</p>
          <p className="dpmn-supporting-text dpmn-mono">Tracking #{pkg.trackingNumber}</p>
          <p className="dpmn-supporting-text">Delivered {formatRelative(pkg.deliveredAt)}</p>

          {pkg.isGift && pkg.gifterName && (
            <div className={styles.gifterRow}>
              <span className={styles.gifterAvatar}>{pkg.gifterAvatar}</span>
              <span className={styles.gifterName}>Gift from {pkg.gifterName}</span>
            </div>
          )}
        </div>

        {pkg.status === "claimable" && (
          <div className={styles.footer}>
            <div>
              <span className={styles.rewardLine}>
                <ZapIcon color="#e85601" size={15} /> +{pkg.rewardXp} XP
              </span>
              <div className={styles.countdownLine}>
                <span className={`${styles.pulseDot} ${pkg.isGift ? styles.pulseDotPink : styles.pulseDotGold}`} />
                <span className={`dpmn-mono ${styles.countdownText} ${pkg.isGift ? styles.countdownGold : styles.countdownPink}`}>
                  {formatCountdown(Math.max(0, msLeft))} left
                </span>
              </div>
            </div>

            <button
              type="button"
              className={`dpmn-button dpmn-button-small dpmn-button-pill ${pkg.isGift ? "dpmn-button-gold" : "dpmn-button-pink"} ${styles.claimButton}`}
              onClick={() => onClaim(pkg.shipmentId)}
            >
              {pkg.isGift ? (
                <>
                  <GiftIcon color="currentColor" size={12} /> CLAIM GIFT
                </>
              ) : (
                <>
                  <BoxIcon color="currentColor" size={12} /> CLAIM
                </>
              )}
            </button>
          </div>
        )}

        {pkg.status === "claimed" && (
          <div className={styles.footer}>
            <span className={styles.rewardLine}>
              <ZapIcon color="#ff7b00" size={14} /> +{pkg.rewardXp} XP earned
            </span>
            {pkg.claimedAt && <span className={styles.claimedTime}>{formatRelative(pkg.claimedAt)}</span>}
          </div>
        )}

        {pkg.status === "expired" && (
          <div className={styles.footer}>
            <p className={`dpmn-supporting-text ${styles.expiredLine}`}>
              <XCircleIcon color="currentColor" size={13} />
              {pkg.isGift ? `Gift from ${pkg.gifterName} — ` : "Reward forfeited — "}
              <span className={styles.strikethrough}>{pkg.rewardXp} XP lost</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
