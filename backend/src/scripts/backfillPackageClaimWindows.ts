import mongoose from "mongoose";
import { DATABASE_URL } from "../config";
import { ShipmentModel } from "../models/shipment";

// Mirrors the constants in shipmentService.ts (CLAIM_WINDOW_MS,
// computeClaimReward) — duplicated here rather than imported so this
// one-time backfill doesn't require touching that file. Keep these in sync
// with shipmentService.ts if the reward formula changes there.
const CLAIM_WINDOW_MS = 1000 * 60 * 60 * 24 * 2; // 2 days to claim after delivery
const CLAIM_XP_PER_DOLLAR = 1;
const CLAIM_MIN_XP = 10;
const CLAIM_MAX_XP = 60;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function computeClaimReward(priceAtPurchase: number, quantity: number): number {
  const orderValue = priceAtPurchase * quantity;
  return clamp(Math.round(orderValue * CLAIM_XP_PER_DOLLAR), CLAIM_MIN_XP, CLAIM_MAX_XP);
}

// One-time backfill: for every shipment that's already been delivered,
// (re)set claimWindowExpiresAt to exactly 2 days after deliveredAt, and fill
// in claimRewardXp for any shipment that predates the Package Claim feature
async function backfillPackageClaimWindows() {
  try {
    console.log("Connecting to database...");
    await mongoose.connect(DATABASE_URL);

    const deliveredShipments = await ShipmentModel.find({ deliveredAt: { $ne: null } }).exec();
    console.log(`Found ${deliveredShipments.length} delivered shipments.`);

    let updatedCount = 0;
    for (const shipment of deliveredShipments) {
      const claimWindowExpiresAt = new Date(shipment.deliveredAt!.getTime() + CLAIM_WINDOW_MS);
      const claimRewardXp = shipment.claimRewardXp ?? computeClaimReward(shipment.priceAtPurchase, shipment.quantity);

      await ShipmentModel.updateOne(
        { _id: shipment._id },
        { $set: { claimWindowExpiresAt, claimRewardXp } },
      ).exec();
      updatedCount += 1;
    }

    console.log(`Backfilled claimWindowExpiresAt/claimRewardXp on ${updatedCount} delivered shipments.`);

    // Verification sample
    const sample = await ShipmentModel.find({ deliveredAt: { $ne: null } })
      .select("trackingNumber deliveredAt claimWindowExpiresAt claimedAt claimRewardXp")
      .limit(5)
      .exec();
    console.log("Sample verification:");
    sample.forEach((shipment) => {
      console.log(
        `  - ${shipment.trackingNumber}: deliveredAt=${shipment.deliveredAt?.toISOString()}, ` +
          `claimWindowExpiresAt=${shipment.claimWindowExpiresAt?.toISOString()}, ` +
          `claimedAt=${shipment.claimedAt?.toISOString() ?? "null"}, claimRewardXp=${shipment.claimRewardXp}`,
      );
    });
  } catch (error) {
    console.error("Error backfilling package claim windows:", error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  backfillPackageClaimWindows();
}

export { backfillPackageClaimWindows };
