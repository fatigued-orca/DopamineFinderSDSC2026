import type { Address } from "../types/address";
import type { OrderView } from "../types/order";
import type { ShipmentView } from "../types/shipment";
import { request } from "./client";

export interface CheckoutResult {
  order: OrderView;
  shipments: ShipmentView[];
  hasScavengerHuntTarget?: boolean;
  scavengerHuntProductName?: string;
  scavengerHuntProductImageURL?: string;
  userCompletedChallenge?: boolean;
  leveledUp?: boolean;
  newLevel?: number | null;
  currencyBalance: number;
  amountSpent: number;
}

export function placeCheckout(shippingAddress: Address): Promise<CheckoutResult> {
  return request<CheckoutResult>("/api/checkout", {
    method: "POST",
    body: JSON.stringify({ shippingAddress }),
  });
}
