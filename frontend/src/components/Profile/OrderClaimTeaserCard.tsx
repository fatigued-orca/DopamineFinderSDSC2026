import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyOrderClaims } from "../../api/orderClaims";

type OrderClaimTeaserCardProps = {
  onHoverChange?: (isHovered: boolean) => void;
};

export default function OrderClaimTeaserCard({ onHoverChange }: OrderClaimTeaserCardProps) {
  const [claimableCount, setClaimableCount] = useState(0);
  const [xpAvailable, setXpAvailable] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getMyOrderClaims()
      .then((claims) => {
        if (cancelled) return;
        const claimable = claims.filter((claim) => claim.status === "claimable");
        setClaimableCount(claimable.length);
        setXpAvailable(claimable.reduce((sum, claim) => sum + claim.rewardXp, 0));
      })
      .catch(() => {
        // A failed background check shouldn't block the rest of the profile page.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const hasClaimable = claimableCount > 0;

  return (
    <article
      className="dpmn-card dpmn-card-padded dpmn-card-orange dpmn-card-playful card-3 order-claim-teaser-card"
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
    >
      <div className="order-claim-teaser-text">
        <p className="dpmn-eyebrow dpmn-eyebrow-pink">Order Claim</p>
        <h3>
          {hasClaimable
            ? `${claimableCount} order${claimableCount > 1 ? "s" : ""} ready to claim — +${xpAvailable} XP available`
            : "No orders ready to claim"}
        </h3>
      </div>

      <Link to="/claims" className="dpmn-button dpmn-button-primary order-claim-teaser-button">
        {hasClaimable ? "Claim now" : "View rewards"}
      </Link>
    </article>
  );
}
