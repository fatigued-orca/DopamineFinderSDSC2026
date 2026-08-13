import type { ClaimAllOrdersResult, ClaimOrderResult, OrderClaimView } from "../types/orderClaim";
import { request } from "./client";

export { ApiError } from "./client";

export function getMyOrderClaims(): Promise<OrderClaimView[]> {
  return request<OrderClaimView[]>("/api/order-claims");
}

export function claimOrder(shipmentId: string): Promise<ClaimOrderResult> {
  return request<ClaimOrderResult>(`/api/order-claims/${shipmentId}/claim`, {
    method: "POST",
  });
}

export function claimAllOrders(): Promise<ClaimAllOrdersResult> {
  return request<ClaimAllOrdersResult>("/api/order-claims/claim-all", {
    method: "POST",
  });
}
