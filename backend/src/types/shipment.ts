import type { Address } from "./address";

export type ShipmentStatus = "order_placed" | "shipped" | "out_for_delivery" | "delivered";

export type PackageClaimStatus = "not_yet_delivered" | "claimable" | "claimed" | "expired";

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
}
