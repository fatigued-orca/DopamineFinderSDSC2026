import { Schema, model, type HydratedDocument, Types } from "mongoose";

export interface Friendship {
  userId: Types.ObjectId;
  friendId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type FriendshipDocument = HydratedDocument<Friendship>;

const friendshipSchema = new Schema<Friendship>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    friendId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
  },
  { timestamps: true },
);

// mutual friendship is always two rows (A→B and B→A)
friendshipSchema.index({ userId: 1, friendId: 1 }, { unique: true });

export const FriendshipModel = model<Friendship>("Friendship", friendshipSchema);
