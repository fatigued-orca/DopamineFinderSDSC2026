import { Schema, model, Types, type HydratedDocument } from "mongoose";
import type { LeagueTier } from "../types/leaderboard";

export interface LeaderboardCohort {
  tier: LeagueTier;
  weekIdentifier: string;
  userIds: Types.ObjectId[];
  // Set once this cohort's week has ended and promotions/demotions have
  // been applied to its members, so a second concurrent trigger doesn't
  // re-process (and double-promote) the same cohort.
  processed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type LeaderboardCohortDocument = HydratedDocument<LeaderboardCohort>;

const leaderboardCohortSchema = new Schema<LeaderboardCohort>(
  {
    tier: { type: String, required: true, enum: ["Bronze", "Silver", "Gold", "Platinum", "Emerald"] },
    weekIdentifier: { type: String, required: true },
    userIds: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
    processed: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// A tier can have many concurrent ~12-person cohorts open in the same week
// (larger when overflow is distributed), so this speeds up "find this
// tier/week's cohorts" lookups without being unique.
leaderboardCohortSchema.index({ tier: 1, weekIdentifier: 1 });

export const LeaderboardCohortModel = model<LeaderboardCohort>("LeaderboardCohort", leaderboardCohortSchema);
