import { Schema, model, type HydratedDocument, Types } from "mongoose";
import { addressSchema } from "./addressSchema";
import type { Address } from "../types/address";
import type { Courier, RouteStop } from "../types/shipment";

// each item in a multi-item order ships and tracks independently, with its own randomized route, courier, and timing
export interface Shipment {
  orderId: Types.ObjectId;
  userId: Types.ObjectId;
  productId: Types.ObjectId;
  productName: string;
  productImageURL?: string;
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
    orderId: { type: Schema.Types.ObjectId, required: true, ref: "Order", index: true },
    userId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    productId: { type: Schema.Types.ObjectId, required: true, ref: "Product" },
    productName: { type: String, required: true, trim: true },
    productImageURL: { type: String, trim: true, match: /^https?:\/\/.+/ },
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
  },
  {
    timestamps: true,
  },
);

// Serves listShipmentsForUser's find({ userId }).sort({ createdAt: -1 }) —
// the leading field also covers plain userId-only lookups, so no separate
// single-field userId index is needed.
shipmentSchema.index({ userId: 1, createdAt: -1 });

export const ShipmentModel = model<Shipment>("Shipment", shipmentSchema);
