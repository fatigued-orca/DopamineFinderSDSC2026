import type { Address } from "./address";

export type ShipmentStatus = "order_placed" | "shipped" | "out_for_delivery" | "delivered";

export interface RouteStop {
  key: string;
  label: string;
  x: number;
  y: number;
  scheduledAt: string;
}

export interface Courier {
  name: string;
  vehicle: string;
  rating: number;
  deliveryCount: number;
}

// The exact shape returned by every /api/shipments endpoint (toShipmentView
// on the backend). Dates arrive as ISO strings over JSON, not Date objects.
export interface ShipmentView {
  id: string;
  orderId: string;
  userId: string;
  productId: string;
  productName: string;
  productImageURL?: string;
  destinationAddress: Address;
  courier: Courier;
  route: RouteStop[];
  placedAt: string;
  shippedAt: string;
  estimatedDeliveryAt: string;
  deliveredAt: string | null;
  status: ShipmentStatus;
  currentStopKey: string;
  courierPosition: { x: number; y: number };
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
