import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { claimPackage } from "../api/packageClaims";
import { ApiError } from "../api/client";
import { DPMNcoloring } from "../lib/dpmncoloring";
import type { ClaimPackageResult, PackageClaimView } from "../types/packageClaim";
import { GiftIcon, SparklesIcon, ZapIcon } from "./icons";
import styles from "./ClaimModal.module.css";

function fireConfetti() {
  const colors = [
    DPMNcoloring.pink,
    DPMNcoloring.blue,
    DPMNcoloring.gold,
    DPMNcoloring.lime,
    DPMNcoloring.orange,
    DPMNcoloring.violet,
  ];
  confetti({ startVelocity:85, particleCount: 200, spread: 120, origin: { y: 0.90 }, colors, scalar: 1.5 });
  window.setTimeout(
    () => confetti({ startVelocity:85, particleCount: 200, spread: 120, origin: { y: 0.90, x: 0.2 }, colors, angle: 60 }),
    200,
  );
  window.setTimeout(
    () => confetti({ startVelocity:85, particleCount: 200, spread: 120, origin: { y: 0.90, x: 0.8 }, colors, angle: 120 }),
    200,
  );
}

interface ClaimModalProps {
  pkg: PackageClaimView;
  onClose: (result: ClaimPackageResult) => void;
  onError: (message: string) => void;
}

export function ClaimModal({ pkg, onClose, onError }: ClaimModalProps) {
  const [result, setResult] = useState<ClaimPackageResult | null>(null);

  useEffect(() => {
    let cancelled = false;

    claimPackage(pkg.shipmentId)
      .then((claimed) => {
        if (cancelled) return;
        fireConfetti();
        setResult(claimed);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = error instanceof ApiError ? error.message : "Failed to claim this package.";
        onError(message);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pkg.shipmentId]);

  if (!result) {
    return (
      <div className={styles.overlay}>
        <div className={styles.panel}>
          <p className="dpmn-supporting-text">Claiming your reward…</p>
        </div>
      </div>
    );
  }

  const isGift = Boolean(pkg.isGift);

  return (
    <div className={styles.overlay} onClick={() => onClose(result)}>
      <div className={`${styles.panel} dpmn-rainbow-border`} onClick={(event) => event.stopPropagation()}>
        <div className={styles.iconWrap} style={{ color: isGift ? DPMNcoloring.pink : DPMNcoloring.lime }}>
          {isGift ? <GiftIcon color="currentColor" size={52} /> : <ZapIcon color="currentColor" size={52} />}
        </div>

        <p className={`dpmn-eyebrow ${isGift ? "dpmn-eyebrow-pink" : "dpmn-eyebrow-lime"} ${styles.eyebrow}`}>
          {isGift ? "Gift Claimed!" : "Package Claimed!"}
        </p>

        {isGift && pkg.gifterName && (
          <p className={`dpmn-supporting-text ${styles.gifterLine}`}>
            Sent by <strong style={{ color: DPMNcoloring.pink }}>{pkg.gifterName}</strong>
          </p>
        )}

        <h2 className={styles.title}>{pkg.productName}</h2>
        <p className={`dpmn-supporting-text ${styles.meta}`}>
          <span className="dpmn-mono">#{pkg.orderId}</span>
          <br />
          <span className="dpmn-mono">{pkg.trackingNumber}</span>
        </p>

        <div className={`dpmn-card dpmn-background-lime ${styles.rewardCard}`}>
          <div className={styles.rewardIcon}>
            <ZapIcon color="#3a6200" size={32} />
          </div>
          <p className={styles.rewardValue}>+{result.xpGained} XP</p>
          <p className={styles.rewardCaption}>added to your profile</p>
        </div>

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
