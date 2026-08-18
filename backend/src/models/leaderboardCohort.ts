import { Schema, model, Types, type HydratedDocument } from "mongoose";
import type { LeagueTier } from "../types/leaderboard";

export interface LeaderboardCohort {
  tier: LeagueTier;
  // The timestamp when this cohort expires / should be refreshed. When
  // cohorts are (re)created the default is 7 days in the future.
  expireDate: Date;
  userIds: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export type LeaderboardCohortDocument = HydratedDocument<LeaderboardCohort>;

const leaderboardCohortSchema = new Schema<LeaderboardCohort>(
  {
    tier: { type: String, required: true, enum: ["Bronze", "Silver", "Gold", "Platinum", "Emerald"] },
    expireDate: { type: Date, required: true, default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    userIds: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
    
  },
  { timestamps: true },
);

// A tier can have many concurrent cohorts; index by tier for lookups.
leaderboardCohortSchema.index({ tier: 1 });

export const LeaderboardCohortModel = model<LeaderboardCohort>("LeaderboardCohort", leaderboardCohortSchema);
