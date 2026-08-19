import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { claimAllOrders } from "../api/orderClaims";
import { ApiError } from "../api/client";
import { DPMNcoloring } from "../lib/dpmncoloring";
import type { ClaimAllOrdersResult } from "../types/orderClaim";
import { SparklesIcon, ZapIcon } from "./icons";
import modalStyles from "./OrderClaimModal.module.css";
import styles from "./OrderClaimAllModal.module.css";

function fireConfetti() {
  const colors = [
    DPMNcoloring.pink,
    DPMNcoloring.blue,
    DPMNcoloring.gold,
    DPMNcoloring.lime,
    DPMNcoloring.orange,
    DPMNcoloring.violet,
  ];
  confetti({ startVelocity: 85, particleCount: 260, spread: 130, origin: { y: 0.9 }, colors, scalar: 1.5 });
  window.setTimeout(
    () => confetti({ startVelocity: 85, particleCount: 260, spread: 130, origin: { y: 0.9, x: 0.15 }, colors, angle: 60 }),
    200,
  );
  window.setTimeout(
    () => confetti({ startVelocity: 85, particleCount: 260, spread: 130, origin: { y: 0.9, x: 0.85 }, colors, angle: 120 }),
    200,
  );
}

interface OrderClaimAllModalProps {
  onClose: (result: ClaimAllOrdersResult) => void;
  onError: (message: string) => void;
}

export function OrderClaimAllModal({ onClose, onError }: OrderClaimAllModalProps) {
  const [result, setResult] = useState<ClaimAllOrdersResult | null>(null);

  useEffect(() => {
    let cancelled = false;

    claimAllOrders()
      .then((claimed) => {
        if (cancelled) return;
        if (claimed.claims.length > 0) fireConfetti();
        setResult(claimed);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = error instanceof ApiError ? error.message : "Failed to claim your orders.";
        onError(message);
      });

    return () => {
      cancelled = true;
    };
    // Runs exactly once on mount, matching OrderClaimModal's pattern —
    // onError is intentionally excluded so a parent re-render (e.g.
    // hovering a card behind the modal) can't refire this and double-POST.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!result) {
    return (
      <div className={modalStyles.overlay}>
        <div className={modalStyles.panel}>
          <p className="dpmn-supporting-text">Claiming all your rewards…</p>
        </div>
      </div>
    );
  }

  const count = result.claims.length;

  return (
    <div className={modalStyles.overlay} onClick={() => onClose(result)}>
      <div className={`${modalStyles.panel} dpmn-rainbow-border`} onClick={(event) => event.stopPropagation()}>
        <div className={modalStyles.iconWrap} style={{ color: DPMNcoloring.lime }}>
          <ZapIcon color="currentColor" size={52} />
        </div>

        <p className={`dpmn-eyebrow dpmn-eyebrow-lime ${modalStyles.eyebrow}`}>
          {count > 0 ? `${count} Order${count > 1 ? "s" : ""} Claimed!` : "Nothing to claim"}
        </p>

        <div className={`dpmn-card dpmn-background-lime ${modalStyles.rewardCard}`}>
          <div className={modalStyles.rewardIcon}>
            <ZapIcon color="#3a6200" size={32} />
          </div>
          <p className={modalStyles.rewardValue}>+{result.totalXpGained} XP</p>
          <p className={modalStyles.rewardCaption}>added to your profile</p>
        </div>

        {count > 0 && (
          <div className={styles.list}>
            {result.claims.map((claim) => (
              <div key={claim.shipmentId} className={styles.listItem}>
                <span className={styles.listItemName}>{claim.productName}</span>
                <span className={styles.listItemXp}>+{claim.xpGained} XP</span>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          className="dpmn-button dpmn-button-primary dpmn-button-large dpmn-button-pill"
          style={{ width: "100%" }}
          onClick={() => onClose(result)}
        >
          <SparklesIcon color="currentColor" size={16} /> Let&apos;s go!
        </button>
      </div>
    </div>
  );
}
