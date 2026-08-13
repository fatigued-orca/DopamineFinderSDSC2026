import { useEffect, useState } from "react";
import type { OrderClaimView } from "../types/orderClaim";
import { DPMNcoloring } from "../lib/dpmncoloring";
import { formatCountdown } from "../lib/pacificCountdown";
import { BoxIcon, CheckCircleIcon, ClockIcon, GiftIcon, XCircleIcon, ZapIcon } from "./icons";
import styles from "./OrderClaimCard.module.css";

const URGENT_THRESHOLD_MS = 6 * 60 * 60 * 1000;

function formatRelative(iso: string): string {
  const diffHours = (Date.now() - new Date(iso).getTime()) / 3_600_000;
  if (diffHours < 1) return "just now";
  if (diffHours < 24) return `${Math.floor(diffHours)}h ago`;
  return `${Math.floor(diffHours / 24)}d ago`;
}

interface OrderClaimCardProps {
  order: OrderClaimView;
  onClaim: (shipmentId: string) => void;
  onHover?: (color: string | null) => void;
}

export function OrderClaimCard({ order, onClaim, onHover }: OrderClaimCardProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (order.status !== "claimable") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [order.status]);

  const deadline = new Date(order.claimWindowExpiresAt).getTime();
  const msLeft = deadline - now;
  const urgent = order.status === "claimable" && msLeft < URGENT_THRESHOLD_MS;

  const accentColor = order.isGift
    ? DPMNcoloring.pink
    : order.status === "claimable"
      ? DPMNcoloring.gold
      : order.status === "claimed"
        ? DPMNcoloring.lime
        : DPMNcoloring.blue;

  // Same border+shadow app.css already defines per color (.dpmn-card-pink,
  // .dpmn-card-gold, etc.) instead of re-deriving "2px solid + 4px 4px 0"
  // from the raw hex above.
  const accentClass = order.isGift
    ? "dpmn-card-pink"
    : order.status === "claimable"
      ? "dpmn-card-gold"
      : order.status === "claimed"
        ? "dpmn-card-lime"
        : "dpmn-card-blue";

  return (
    <div
      className={`${styles.card} dpmn-card-interactive ${accentClass} ${order.status === "expired" ? styles.expired : ""}`}
      onMouseEnter={() => onHover?.(accentColor)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className={`${styles.body} dpmn-card-padded`}>
        <div className={styles.topRow}>
          <div className={`${styles.thumb} ${order.status === "expired" ? styles.thumbExpired : ""}`}>
            {order.productImageURL ? (
              <img src={order.productImageURL} alt={order.productName} />
            ) : (
              <BoxIcon color="var(--muted-foreground)" size={28} />
            )}
          </div>

          <div className={styles.info}>
            <div className={styles.titleRow}>
              <h4 className={order.status === "expired" ? styles.titleExpired : undefined}>{order.productName}</h4>

              {order.status === "claimable" &&
                (order.isGift ? (
                  <span className="dpmn-badge dpmn-badge-pink">
                    <GiftIcon color="currentColor" size={11} /> Gift
                  </span>
                ) : (
                  <span className="dpmn-badge dpmn-badge-warning">
                    <ClockIcon color="currentColor" size={11} /> {urgent ? "Urgent" : "Ready"}
                  </span>
                ))}
              {order.status === "claimed" && (
                <span className="dpmn-badge dpmn-badge-success">
                  <CheckCircleIcon color="currentColor" size={11} /> {order.isGift ? "Gift Claimed" : "Claimed"}
                </span>
              )}
              {order.status === "expired" && (
                <span className="dpmn-badge dpmn-badge-neutral">
                  <XCircleIcon color="currentColor" size={11} /> Expired
                </span>
              )}
            </div>
          </div>
        </div>

        <div className={styles.meta}>
          <p className="dpmn-supporting-text dpmn-mono">Order #{order.orderId}</p>
          <p className="dpmn-supporting-text dpmn-mono">Tracking #{order.trackingNumber}</p>
          <p className="dpmn-supporting-text">Delivered {formatRelative(order.deliveredAt)}</p>

          {order.isGift && order.gifterName && (
            <div className={styles.gifterRow}>
              <span className={styles.gifterAvatar}>{order.gifterAvatar}</span>
              <span className={styles.gifterName}>Gift from {order.gifterName}</span>
            </div>
          )}
        </div>

        {order.status === "claimable" && (
          <div className={styles.footer}>
            <div>
              <span className={styles.rewardLine}>
                <ZapIcon color="#e85601" size={15} /> +{order.rewardXp} XP
              </span>
              <div className={styles.countdownLine}>
                <span className={`${styles.pulseDot} ${order.isGift ? styles.pulseDotPink : styles.pulseDotGold}`} />
                <span
                  className={`dpmn-mono ${styles.countdownText} ${order.isGift ? styles.countdownGold : styles.countdownPink}`}
                >
                  {formatCountdown(Math.max(0, msLeft))} left
                </span>
              </div>
            </div>

            <button
              type="button"
              className={`dpmn-button dpmn-button-small dpmn-button-pill ${order.isGift ? "dpmn-button-gold" : "dpmn-button-pink"} ${styles.claimButton}`}
              onClick={() => onClaim(order.shipmentId)}
            >
              {order.isGift ? (
                <>
                  <GiftIcon color="currentColor" size={15} /> CLAIM GIFT
                </>
              ) : (
                <>
                  <ZapIcon color="currentColor" size={15} /> CLAIM
                </>
              )}
            </button>
          </div>
        )}

        {order.status === "claimed" && (
          <div className={styles.footer}>
            <span className={styles.rewardLine}>
              <ZapIcon color="#ff7b00" size={14} /> +{order.rewardXp} XP earned
            </span>
            {order.claimedAt && <span className={styles.claimedTime}>{formatRelative(order.claimedAt)}</span>}
          </div>
        )}

        {order.status === "expired" && (
          <div className={styles.footer}>
            <p className={`dpmn-supporting-text ${styles.expiredLine}`}>
              <XCircleIcon color="currentColor" size={13} />
              {order.isGift ? `Gift from ${order.gifterName} — ` : "Reward forfeited — "}
              <span className={styles.strikethrough}>{order.rewardXp} XP lost</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
