import { Schema, model, type HydratedDocument, Types } from "mongoose";
import { addressSchema } from "./addressSchema";
import type { Address } from "../types/address";
import type { Courier, RouteStop } from "../types/shipment";

// each item in a multi-item order ships and tracks independently, with its own randomized route, courier, and timing
export interface Shipment {
  trackingNumber: string;
  productId: Types.ObjectId;
  quantity: number;
  // Unit price snapshotted from Product.price at creation time, so a later
  // price change doesn't retroactively alter this shipment's transaction history.
  priceAtPurchase: number;
  // Snapshot of the shipping address resolved by the caller at
  // shipment-creation time, so a later address edit elsewhere doesn't
  // change an in-flight shipment's destination
  destinationAddress: Address;
  courier: Courier;
  route: RouteStop[];
  placedAt: Date;
  shippedAt: Date;
  estimatedDeliveryAt: Date;
  deliveredAt: Date | null;
  // Order Claim: set once, alongside deliveredAt, the first time this
  // shipment is observed as delivered. Snapshotted rather than computed at
  // claim time so a later change to the reward formula doesn't retroactively
  // alter a reward a user already saw.
  claimWindowExpiresAt: Date | null;
  claimedAt: Date | null;
  claimRewardXp: number | null;
  // Set when this shipment was materialized by the gifting feature rather
  // than a real checkout, so Order Claim (and anywhere else that cares) can
  // show a "Gift" tag without joining back to the Gift collection.
  giftId: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export type ShipmentDocument = HydratedDocument<Shipment>;

const routeStopSchema = new Schema<RouteStop>(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    scheduledAt: { type: Date, required: true },
  },
  { _id: false },
);

const courierSchema = new Schema<Courier>(
  {
    name: { type: String, required: true },
    vehicle: { type: String, required: true },
    rating: { type: Number, required: true, min: 0, max: 5 },
    deliveryCount: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const shipmentSchema = new Schema<Shipment>(
  {
    trackingNumber: { type: String, required: true, unique: true, trim: true },
    productId: { type: Schema.Types.ObjectId, required: true, ref: "Product" },
    quantity: { type: Number, required: true, min: 1 },
    priceAtPurchase: { type: Number, required: true, min: 0 },
    destinationAddress: { type: addressSchema, required: true },
    courier: { type: courierSchema, required: true },
    route: {
      type: [routeStopSchema],
      required: true,
      validate: {
        validator: (route: RouteStop[]) => route.length >= 2,
        message: "Route must contain at least an origin and a destination.",
      },
    },
    placedAt: { type: Date, required: true },
    shippedAt: { type: Date, required: true },
    estimatedDeliveryAt: { type: Date, required: true },
    deliveredAt: { type: Date, default: null },
    claimWindowExpiresAt: { type: Date, default: null },
    claimedAt: { type: Date, default: null },
    claimRewardXp: { type: Number, default: null, min: 0 },
    giftId: { type: Schema.Types.ObjectId, ref: "Gift", default: null },
  },
  {
    timestamps: true,
  },
);

shipmentSchema.index({ productId: 1 });
shipmentSchema.index({ createdAt: -1 });
shipmentSchema.index({ placedAt: -1 });
shipmentSchema.index({ deliveredAt: 1 });

export const ShipmentModel = model<Shipment>("Shipment", shipmentSchema);
