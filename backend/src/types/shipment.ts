import type { Address } from "./address";

export type ShipmentStatus = "order_placed" | "shipped" | "out_for_delivery" | "delivered";

export type OrderClaimStatus = "not_yet_delivered" | "claimable" | "claimed" | "expired";

export interface RouteStop {
  key: string;
  label: string;
  x: number;
  y: number;
  scheduledAt: Date;
}

export interface Courier {
  name: string;
  vehicle: string;
  rating: number;
  deliveryCount: number;
}

export interface ShipmentItemInput {
  productId: string;
  quantity: number;
}

export interface CreateShipmentsInput {
  shippingAddress: Address;
  items: ShipmentItemInput[];
  // Set by the gifting feature when materializing the recipient's shipments;
  // absent for a normal checkout.
  giftId?: string;
}
