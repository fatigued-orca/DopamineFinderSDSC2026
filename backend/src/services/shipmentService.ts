import mongoose, { Types, type ClientSession } from "mongoose";
import { ShipmentModel, type ShipmentDocument } from "../models/shipment";
import { ProductModel, type ProductDocument } from "../models/productModel";
import type { Address } from "../types/address";
import type { CreateShipmentsInput, ShipmentItemInput } from "../types/shipment";
import { computeShipmentProgress } from "../utils/shipmentStatus";
import { generateRoute, generateTrackingNumber, pickCourier } from "../utils/routeGenerator";
import { HttpError } from "../utils/httpError";
import { buildPaginatedResult, type PaginationParams } from "../utils/pagination";

const MIN_SHIP_DELAY_MS = 1000 * 60 * 60 * 2; // 2 hours after checkout
const MAX_SHIP_DELAY_MS = 1000 * 60 * 60 * 10; // 10 hours after checkout
const MIN_TRANSIT_DAYS = 2;
const MAX_TRANSIT_DAYS = 10;

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

// Shipment only stores a productId reference — name/image are resolved from
// the real Product here rather than snapshotted onto the shipment.
async function fetchProductsById(productIds: Types.ObjectId[]): Promise<Map<string, ProductDocument>> {
  const products = await ProductModel.find({ _id: { $in: productIds } }).exec();
  return new Map(products.map((product) => [product.id, product]));
}

async function createShipmentForItem(
  destinationAddress: Address,
  item: ShipmentItemInput,
  product: ProductDocument,
  placedAt: Date,
  session: ClientSession,
): Promise<ShipmentDocument> {
  const shippedAt = new Date(placedAt.getTime() + randomBetween(MIN_SHIP_DELAY_MS, MAX_SHIP_DELAY_MS));
  const transitDays = randomBetween(MIN_TRANSIT_DAYS, MAX_TRANSIT_DAYS);
  const estimatedDeliveryAt = new Date(shippedAt.getTime() + transitDays * 24 * 60 * 60 * 1000);

  const [shipment] = await ShipmentModel.create(
    [
      {
        trackingNumber: generateTrackingNumber(),
        productId: new Types.ObjectId(item.productId),
        quantity: item.quantity,
        // Read from the real Product, never trusted from client input — the
        // server is the source of truth for what was actually paid.
        priceAtPurchase: product.price,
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
// after they create their own Order record — that Order is expected to hold
// the returned shipments' ids itself. `placedAt` is "now" — the moment this
// is called is the moment tracking considers the package placed.
export async function createShipmentsForOrder(input: CreateShipmentsInput) {
  // Normalized once here so a client-supplied id with different casing
  // (still a valid ObjectId, just not canonically lowercase) matches the
  // map keys below instead of being wrongly rejected as "not found."
  const items = input.items.map((item) => ({
    item,
    normalizedProductId: new Types.ObjectId(item.productId).toString(),
  }));
  const products = await fetchProductsById(items.map(({ normalizedProductId }) => new Types.ObjectId(normalizedProductId)));

  for (const { item, normalizedProductId } of items) {
    if (!products.has(normalizedProductId)) {
      throw new HttpError(400, `No product found for productId ${item.productId}.`);
    }
  }

  const placedAt = new Date();

  const session = await mongoose.startSession();

  try {
    const shipments = await session.withTransaction(async (txnSession) => {
      const created: ShipmentDocument[] = [];

      // Sequential, not Promise.all: a single ClientSession only supports
      // one in-flight operation at a time, so running these creates
      // concurrently on it is undefined behavior per the MongoDB driver.
      for (const { item, normalizedProductId } of items) {
        created.push(
          await createShipmentForItem(
            input.shippingAddress,
            item,
            products.get(normalizedProductId)!,
            placedAt,
            txnSession,
          ),
        );
      }

      return created;
    });

    return shipments.map((shipment) => toShipmentView(shipment, products.get(shipment.productId.toString()), placedAt));
  } finally {
    await session.endSession();
  }
}

export function toShipmentView(shipment: ShipmentDocument, product: ProductDocument | undefined, now: Date) {
  const progress = computeShipmentProgress(shipment.route, now);

  return {
    id: shipment.id,
    trackingNumber: shipment.trackingNumber,
    productId: shipment.productId,
    productName: product?.name,
    productImageURL: product?.listingImageURL,
    quantity: shipment.quantity,
    priceAtPurchase: shipment.priceAtPurchase,
    // .id is Mongoose's built-in string virtual over the subdocument's _id
    // (available now that addressSchema no longer disables _id).
    destinationAddress: {
      id: shipment.destinationAddress.id,
      line1: shipment.destinationAddress.line1,
      city: shipment.destinationAddress.city,
      state: shipment.destinationAddress.state,
      zip: shipment.destinationAddress.zip,
    },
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

const TRACKING_NUMBER_PATTERN = /^DPMN-[A-Z0-9]{10}$/i;

export async function getShipmentByTrackingNumber(trackingNumber: string) {
  if (!TRACKING_NUMBER_PATTERN.test(trackingNumber)) {
    throw new HttpError(400, "Invalid tracking number.");
  }

  let shipment = await ShipmentModel.findOne({ trackingNumber }).exec();

  if (!shipment) {
    throw new HttpError(404, "Shipment not found.");
  }

  const now = new Date();
  const progress = computeShipmentProgress(shipment.route, now);

  if (progress.status === "delivered" && !shipment.deliveredAt) {
    const updated = await ShipmentModel.findOneAndUpdate(
      { _id: shipment._id, deliveredAt: null },
      { deliveredAt: shipment.estimatedDeliveryAt },
      { returnDocument: "after" },
    ).exec();

    shipment = updated ?? (await ShipmentModel.findOne({ trackingNumber }).exec());
    // TODO(museum-showcase): this is the one-time "just became delivered"
    // transition — hook the showcase-add here once that feature exists.
  }

  const product = await ProductModel.findById(shipment!.productId).exec();

  return toShipmentView(shipment!, product ?? undefined, now);
}

// The app has no screen that lists a filtered subset of shipments, this
// exists purely so development can browse/spot-check seeded data without
// knowing a tracking number up front.
export async function listAllShipments(pagination: PaginationParams) {
  const [shipments, totalCount] = await Promise.all([
    ShipmentModel.find({}).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit).exec(),
    ShipmentModel.countDocuments({}).exec(),
  ]);
  const now = new Date();
  const products = await fetchProductsById(shipments.map((shipment) => shipment.productId));

  const data = shipments.map((shipment) => toShipmentView(shipment, products.get(shipment.productId.toString()), now));
  return buildPaginatedResult(data, totalCount, pagination);
}
