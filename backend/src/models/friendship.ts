import { Schema, model, type HydratedDocument, Types } from "mongoose";

export interface Friendship {
  userLow: Types.ObjectId;
  userHigh: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type FriendshipDocument = HydratedDocument<Friendship>;

const friendshipSchema = new Schema<Friendship>(
  {
    userLow: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    userHigh: { type: Schema.Types.ObjectId, required: true, ref: "User" },
  },
  { timestamps: true },
);

// One row per friendship, keyed by the pair sorted into a canonical order
// (userLow < userHigh) so add/remove is a single atomic write instead of
// two independent directional pointers.
friendshipSchema.index({ userLow: 1, userHigh: 1 }, { unique: true });

export const FriendshipModel = model<Friendship>("Friendship", friendshipSchema);
