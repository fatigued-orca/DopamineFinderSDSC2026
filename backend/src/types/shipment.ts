import type { Address } from "./address";

export type ShipmentStatus = "order_placed" | "shipped" | "out_for_delivery" | "delivered";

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
  name: string;
  productImageURL?: string;
}

export interface CreateShipmentsInput {
  orderId: string;
  userId: string;
  shippingAddress: Address;
  items: ShipmentItemInput[];
}
