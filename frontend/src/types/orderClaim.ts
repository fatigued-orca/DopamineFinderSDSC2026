export type OrderClaimStatus = "not_yet_delivered" | "claimable" | "claimed" | "expired";

// The exact shape returned by every /api/order-claims endpoint (the
// OrderClaimView built by the backend's orderClaimService). Dates
// arrive as ISO strings over JSON, not Date objects.
export interface OrderClaimView {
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
  status: OrderClaimStatus;
  // Not populated by the backend — reserved for a future gifting feature
  isGift?: boolean;
  gifterName?: string;
  gifterAvatar?: string;
}

export interface ClaimOrderResult extends OrderClaimView {
  xpGained: number;
}

export interface ClaimAllOrdersResult {
  claims: ClaimOrderResult[];
  totalXpGained: number;
}
