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
  trackingNumber: string;
  productId: string;
  // Resolved live from the real Product by the backend, not stored on the
  // shipment — undefined if the referenced product no longer exists.
  productName?: string;
  productImageURL?: string;
  quantity: number;
  // Unit price snapshotted from Product.price at creation time — won't
  // reflect later Product price changes.
  priceAtPurchase: number;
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
  quantity: number;
}

export interface CreateShipmentsInput {
  shippingAddress: Address;
  items: ShipmentItemInput[];
}
