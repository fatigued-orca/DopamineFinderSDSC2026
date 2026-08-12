import { Types } from "mongoose";
import { UserModel } from "../models/user";
import { OrderModel } from "../models/orderModel";
import { ShipmentModel, type ShipmentDocument } from "../models/shipment";
import { ProductModel, type ProductDocument } from "../models/productModel";
import type { PackageClaimStatus } from "../types/shipment";
import { ensureDeliveryFieldsPersisted } from "./shipmentService";
import { addExperience } from "./userCurrencyService";
import { HttpError } from "../utils/httpError";

export interface PackageClaimView {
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
  status: PackageClaimStatus;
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
function deriveClaimStatus(shipment: ShipmentDocument, now: Date): PackageClaimStatus {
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

function toPackageClaimView(
  shipment: ShipmentDocument,
  orderId: string,
  product: ProductDocument | undefined,
  now: Date,
): PackageClaimView {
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
  };
}

// Lists every delivered package across all of this user's orders — claimable,
// claimed, and expired alike. Not-yet-delivered shipments are excluded
// entirely; they aren't part of Package Claim yet.
export async function listPackageClaims(userId: string): Promise<PackageClaimView[]> {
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
    .map(({ shipment, orderId }) => toPackageClaimView(shipment, orderId, productMap.get(shipment.productId.toString()), now))
    .sort((a, b) => b.deliveredAt.getTime() - a.deliveredAt.getTime());
}

export async function claimPackage(userId: string, shipmentId: string): Promise<PackageClaimView & { xpGained: number }> {
  const validUserId = validateUserId(userId);

  if (!Types.ObjectId.isValid(shipmentId)) {
    throw new HttpError(400, "Invalid shipment id.");
  }
  
  const order = await OrderModel.findOne({ userId: validUserId, shipments: shipmentId }).exec();
  if (!order) {
    throw new HttpError(404, "Package not found.");
  }

  const shipment = await ShipmentModel.findById(shipmentId).exec();
  if (!shipment) {
    throw new HttpError(404, "Package not found.");
  }

  const now = new Date();
  const updated = await ensureDeliveryFieldsPersisted(shipment, now);
  const status = deriveClaimStatus(updated, now);

  if (status !== "claimable") {
    throw new HttpError(409, `Package is not currently claimable (status: ${status}).`);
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
    throw new HttpError(409, "Package has already been claimed.");
  }

  const rewardXp = claimed.claimRewardXp ?? 0;
  await addExperience(userId, rewardXp);

  const productMap = await getProductMap([claimed]);
  const view = toPackageClaimView(claimed, order.orderId, productMap.get(claimed.productId.toString()), now);

  return { ...view, xpGained: rewardXp };
}
