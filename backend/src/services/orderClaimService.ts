import { Types } from "mongoose";
import { UserModel } from "../models/user";
import { OrderModel } from "../models/orderModel";
import { ShipmentModel, type ShipmentDocument } from "../models/shipment";
import { ProductModel, type ProductDocument } from "../models/productModel";
import type { OrderClaimStatus } from "../types/shipment";
import { ensureDeliveryFieldsPersisted } from "./shipmentService";
import { addExperience } from "./userCurrencyService";
import { HttpError } from "../utils/httpError";

export interface OrderClaimView {
  shipmentId: string;
  orderId: string;
  trackingNumber: string;
  productId: string;
  productName: string;
  productImageURL?: string;
  quantity: number;
  deliveredAt: Date;
  claimWindowExpiresAt: Date;
  claimedAt: Date | null;
  rewardXp: number;
  status: OrderClaimStatus;
  isGift: boolean;
}

function validateUserId(userId: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(userId)) {
    throw new HttpError(400, "Invalid user id.");
  }
  return new Types.ObjectId(userId);
}

// Derived, never stored — mirrors how shipment status itself is derived from
// route timestamps rather than cached, so the answer is correct no matter
// when it's asked, with no background job keeping it fresh.
function deriveClaimStatus(shipment: ShipmentDocument, now: Date): OrderClaimStatus {
  if (!shipment.deliveredAt) {
    return "not_yet_delivered";
  }
  if (shipment.claimedAt) {
    return "claimed";
  }
  if (shipment.claimWindowExpiresAt && now.getTime() > shipment.claimWindowExpiresAt.getTime()) {
    return "expired";
  }
  return "claimable";
}

async function getProductMap(shipments: ShipmentDocument[]): Promise<Map<string, ProductDocument>> {
  const productIds = shipments.map((shipment) => shipment.productId);
  if (productIds.length === 0) {
    return new Map();
  }
  const products = await ProductModel.find({ _id: { $in: productIds } }).exec();
  return new Map(products.map((product) => [product.id, product]));
}

function toOrderClaimView(
  shipment: ShipmentDocument,
  orderId: string,
  product: ProductDocument | undefined,
  now: Date,
): OrderClaimView {
  return {
    shipmentId: shipment.id,
    orderId,
    trackingNumber: shipment.trackingNumber,
    productId: shipment.productId.toString(),
    productName: product?.name ?? "Unknown product",
    productImageURL: product?.listingImageURL ?? undefined,
    quantity: shipment.quantity,
    deliveredAt: shipment.deliveredAt!,
    claimWindowExpiresAt: shipment.claimWindowExpiresAt!,
    claimedAt: shipment.claimedAt,
    rewardXp: shipment.claimRewardXp ?? 0,
    status: deriveClaimStatus(shipment, now),
    isGift: shipment.giftId != null,
  };
}

// Lists every delivered shipment across all of this user's orders —
// claimable, claimed, and expired alike. Not-yet-delivered shipments are
// excluded entirely; they aren't part of Order Claim yet.
export async function listOrderClaims(userId: string): Promise<OrderClaimView[]> {
  const validUserId = validateUserId(userId);
  const userExists = await UserModel.exists({ _id: validUserId });
  if (!userExists) {
    throw new HttpError(404, "User not found.");
  }

  const orders = await OrderModel.find({ userId: validUserId })
    .populate<{ shipments: ShipmentDocument[] }>("shipments")
    .exec();

  const now = new Date();
  const entries: { shipment: ShipmentDocument; orderId: string }[] = [];

  for (const order of orders) {
    for (const shipment of order.shipments) {
      // Backfills deliveredAt/claimWindowExpiresAt/claimRewardXp for
      // shipments the user never individually opened a tracking page for
      const updated = await ensureDeliveryFieldsPersisted(shipment, now);
      if (updated.deliveredAt) {
        entries.push({ shipment: updated, orderId: order.orderId });
      }
    }
  }

  const productMap = await getProductMap(entries.map((entry) => entry.shipment));

  return entries
    .map(({ shipment, orderId }) => toOrderClaimView(shipment, orderId, productMap.get(shipment.productId.toString()), now))
    .sort((a, b) => b.deliveredAt.getTime() - a.deliveredAt.getTime());
}

export async function claimOrder(
  userId: string,
  shipmentId: string,
): Promise<OrderClaimView & { xpGained: number; leveledUp: boolean; newLevel: number }> {
  const validUserId = validateUserId(userId);

  if (!Types.ObjectId.isValid(shipmentId)) {
    throw new HttpError(400, "Invalid shipment id.");
  }

  const order = await OrderModel.findOne({ userId: validUserId, shipments: shipmentId }).exec();
  if (!order) {
    throw new HttpError(404, "Order not found.");
  }

  const shipment = await ShipmentModel.findById(shipmentId).exec();
  if (!shipment) {
    throw new HttpError(404, "Order not found.");
  }

  const now = new Date();
  const updated = await ensureDeliveryFieldsPersisted(shipment, now);
  const status = deriveClaimStatus(updated, now);

  if (status !== "claimable") {
    throw new HttpError(409, `Order is not currently claimable (status: ${status}).`);
  }

  // Atomic guard against a double-claim race (e.g. a double-click firing two
  // requests) — the update only matches if claimedAt is still null at the
  // moment it runs.
  const claimed = await ShipmentModel.findOneAndUpdate(
    { _id: updated._id, claimedAt: null },
    { claimedAt: now },
    { returnDocument: "after" },
  ).exec();

  if (!claimed) {
    throw new HttpError(409, "Order has already been claimed.");
  }

  const rewardXp = claimed.claimRewardXp ?? 0;
  const xpAward = await addExperience(userId, rewardXp);

  const productMap = await getProductMap([claimed]);
  const view = toOrderClaimView(claimed, order.orderId, productMap.get(claimed.productId.toString()), now);

  return { ...view, xpGained: rewardXp, leveledUp: xpAward.leveledUp, newLevel: xpAward.level };
}

// Claims every currently-claimable shipment across all of this user's
// orders in one pass, granting XP as a single addExperience call rather than
// one per shipment. Mirrors listOrderClaims (for finding candidates) and
// claimOrder (for the atomic per-shipment claim guard).
export async function claimAllOrders(userId: string): Promise<{
  claims: (OrderClaimView & { xpGained: number })[];
  totalXpGained: number;
  leveledUp: boolean;
  newLevel: number | null;
}> {
  const validUserId = validateUserId(userId);

  const orders = await OrderModel.find({ userId: validUserId })
    .populate<{ shipments: ShipmentDocument[] }>("shipments")
    .exec();

  const now = new Date();
  const shipmentEntries = orders.flatMap((order) =>
    order.shipments.map((shipment) => ({ shipment, orderId: order.orderId })),
  );

  // ensureDeliveryFieldsPersisted is a no-op read (no DB call) once
  // deliveredAt is already set — the common case here — so these are safe
  // to run concurrently instead of one at a time.
  const updatedEntries = await Promise.all(
    shipmentEntries.map(async ({ shipment, orderId }) => ({
      shipment: await ensureDeliveryFieldsPersisted(shipment, now),
      orderId,
    })),
  );

  const claimableEntries = updatedEntries.filter(({ shipment }) => deriveClaimStatus(shipment, now) === "claimable");

  let claimedEntries: { shipment: ShipmentDocument; orderId: string; xpGained: number }[] = [];

  if (claimableEntries.length > 0) {
    // One round trip for every claim write instead of one per shipment.
    // Each op still carries its own claimedAt: null filter, so the
    // atomic double-claim guard still applies per document.
    await ShipmentModel.bulkWrite(
      claimableEntries.map(({ shipment }) => ({
        updateOne: {
          filter: { _id: shipment._id, claimedAt: null },
          update: { $set: { claimedAt: now } },
        },
      })),
    );

    const claimedShipments = await ShipmentModel.find({
      _id: { $in: claimableEntries.map(({ shipment }) => shipment._id) },
      claimedAt: now,
    }).exec();
    const claimedById = new Map(claimedShipments.map((shipment) => [shipment.id, shipment]));

    claimedEntries = claimableEntries
      .filter(({ shipment }) => claimedById.has(shipment.id))
      .map(({ shipment, orderId }) => {
        const claimed = claimedById.get(shipment.id)!;
        return { shipment: claimed, orderId, xpGained: claimed.claimRewardXp ?? 0 };
      });
  }

  const totalXpGained = claimedEntries.reduce((sum, entry) => sum + entry.xpGained, 0);
  const xpAward = totalXpGained > 0 ? await addExperience(userId, totalXpGained) : null;

  const productMap = await getProductMap(claimedEntries.map((entry) => entry.shipment));
  const claims = claimedEntries.map((entry) => ({
    ...toOrderClaimView(entry.shipment, entry.orderId, productMap.get(entry.shipment.productId.toString()), now),
    xpGained: entry.xpGained,
  }));

  return {
    claims,
    totalXpGained,
    leveledUp: xpAward?.leveledUp ?? false,
    newLevel: xpAward?.level ?? null,
  };
}
