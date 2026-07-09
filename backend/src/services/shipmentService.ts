import mongoose, { Types, type ClientSession } from "mongoose";
import { ShipmentModel, type ShipmentDocument } from "../models/shipment";
import type { Address } from "../types/address";
import type { CreateShipmentsInput, ShipmentItemInput } from "../types/shipment";
import { computeShipmentProgress } from "../utils/shipmentStatus";
import { generateRoute, pickCourier } from "../utils/routeGenerator";
import { HttpError } from "../utils/httpError";

const MIN_SHIP_DELAY_MS = 1000 * 60 * 60 * 2; // 2 hours after checkout
const MAX_SHIP_DELAY_MS = 1000 * 60 * 60 * 10; // 10 hours after checkout
const MIN_TRANSIT_DAYS = 2;
const MAX_TRANSIT_DAYS = 10;

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

async function createShipmentForItem(
  orderId: Types.ObjectId,
  userId: Types.ObjectId,
  destinationAddress: Address,
  item: ShipmentItemInput,
  placedAt: Date,
  session: ClientSession,
): Promise<ShipmentDocument> {
  const shippedAt = new Date(placedAt.getTime() + randomBetween(MIN_SHIP_DELAY_MS, MAX_SHIP_DELAY_MS));
  const transitDays = randomBetween(MIN_TRANSIT_DAYS, MAX_TRANSIT_DAYS);
  const estimatedDeliveryAt = new Date(shippedAt.getTime() + transitDays * 24 * 60 * 60 * 1000);

  const [shipment] = await ShipmentModel.create(
    [
      {
        orderId,
        userId,
        productId: new Types.ObjectId(item.productId),
        productName: item.name.trim(),
        productImageURL: item.productImageURL,
        destinationAddress,
        courier: pickCourier(),
        route: generateRoute(shippedAt, estimatedDeliveryAt),
        placedAt,
        shippedAt,
        estimatedDeliveryAt,
        deliveredAt: null,
      },
    ],
    { session },
  );

  return shipment;
}

// Called by whoever finalizes a purchase (checkout, once it exists) right
// after they create their own Order record. `placedAt` is "now" — the moment
// this is called is the moment tracking considers the package placed.
export async function createShipmentsForOrder(input: CreateShipmentsInput) {
  if (!Types.ObjectId.isValid(input.orderId)) {
    throw new HttpError(400, "Invalid order id.");
  }

  if (!Types.ObjectId.isValid(input.userId)) {
    throw new HttpError(400, "Invalid user id.");
  }

  const orderId = new Types.ObjectId(input.orderId);
  const userId = new Types.ObjectId(input.userId);
  const placedAt = new Date();

  const session = await mongoose.startSession();

  try {
    const shipments = await session.withTransaction(async (txnSession) => {
      const created: ShipmentDocument[] = [];

      // Sequential, not Promise.all: a single ClientSession only supports
      // one in-flight operation at a time, so running these creates
      // concurrently on it is undefined behavior per the MongoDB driver.
      for (const item of input.items) {
        created.push(await createShipmentForItem(orderId, userId, input.shippingAddress, item, placedAt, txnSession));
      }

      return created;
    });

    return shipments.map((shipment) => toShipmentView(shipment, placedAt));
  } finally {
    await session.endSession();
  }
}

export function toShipmentView(shipment: ShipmentDocument, now: Date) {
  const progress = computeShipmentProgress(shipment.route, now);

  return {
    id: shipment.id,
    orderId: shipment.orderId,
    userId: shipment.userId,
    productId: shipment.productId,
    productName: shipment.productName,
    productImageURL: shipment.productImageURL,
    destinationAddress: shipment.destinationAddress,
    courier: shipment.courier,
    route: shipment.route,
    placedAt: shipment.placedAt,
    shippedAt: shipment.shippedAt,
    estimatedDeliveryAt: shipment.estimatedDeliveryAt,
    deliveredAt: shipment.deliveredAt,
    status: progress.status,
    currentStopKey: progress.currentStopKey,
    courierPosition: progress.position,
  };
}

export async function getShipmentById(shipmentId: string) {
  if (!Types.ObjectId.isValid(shipmentId)) {
    throw new HttpError(400, "Invalid shipment id.");
  }

  let shipment = await ShipmentModel.findById(shipmentId).exec();

  if (!shipment) {
    throw new HttpError(404, "Shipment not found.");
  }

  const now = new Date();
  const progress = computeShipmentProgress(shipment.route, now);

  if (progress.status === "delivered" && !shipment.deliveredAt) {
    const updated = await ShipmentModel.findOneAndUpdate(
      { _id: shipment._id, deliveredAt: null },
      { deliveredAt: now },
      { new: true },
    ).exec();

    shipment = updated ?? (await ShipmentModel.findById(shipmentId).exec());
    // TODO(museum-showcase): this is the one-time "just became delivered"
    // transition — hook the showcase-add here once that feature exists.
  }

  return toShipmentView(shipment!, now);
}

export async function listShipmentsForOrder(orderId: string) {
  if (!Types.ObjectId.isValid(orderId)) {
    throw new HttpError(400, "Invalid order id.");
  }

  const shipments = await ShipmentModel.find({ orderId }).exec();
  const now = new Date();

  return shipments.map((shipment) => toShipmentView(shipment, now));
}

export async function listShipmentsForUser(userId: string) {
  if (!Types.ObjectId.isValid(userId)) {
    throw new HttpError(400, "Invalid user id.");
  }

  const shipments = await ShipmentModel.find({ userId }).sort({ createdAt: -1 }).exec();
  const now = new Date();

  return shipments.map((shipment) => toShipmentView(shipment, now));
}

// Unfiltered — the app has no screen that lists every shipment across every
// user, this exists purely so development can browse/spot-check seeded data
// without knowing an orderId/userId/shipmentId up front.
export async function listAllShipments() {
  const shipments = await ShipmentModel.find({}).sort({ createdAt: -1 }).exec();
  const now = new Date();

  return shipments.map((shipment) => toShipmentView(shipment, now));
}
