export type PackageClaimStatus = "not_yet_delivered" | "claimable" | "claimed" | "expired";

// The exact shape returned by every /api/package-claims endpoint (the
// PackageClaimView built by the backend's packageClaimService). Dates
// arrive as ISO strings over JSON, not Date objects.
export interface PackageClaimView {
  shipmentId: string;
  orderId: string;
  trackingNumber: string;
  productId: string;
  productName: string;
  productImageURL?: string;
  quantity: number;
  deliveredAt: string;
  claimWindowExpiresAt: string;
  claimedAt: string | null;
  rewardXp: number;
  status: PackageClaimStatus;
  // Not populated by the backend — reserved for a future gifting feature
  isGift?: boolean;
  gifterName?: string;
  gifterAvatar?: string;
}

export interface ClaimPackageResult extends PackageClaimView {
  xpGained: number;
}
