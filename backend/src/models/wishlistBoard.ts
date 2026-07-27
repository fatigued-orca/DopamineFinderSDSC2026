import { Schema, model, type HydratedDocument, Types } from "mongoose";

export interface WishlistBoard {
  userId: Types.ObjectId;
  name: string;
  isDefault: boolean;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type WishlistBoardDocument = HydratedDocument<WishlistBoard>;

const wishlistBoardSchema = new Schema<WishlistBoard>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    isDefault: { type: Boolean, required: true, default: false },
    isPublic: { type: Boolean, required: true, default: false },
  },
  { timestamps: true },
);

wishlistBoardSchema.index({ userId: 1, isDefault: 1 }, { unique: true, partialFilterExpression: { isDefault: true } });

export const WishlistBoardModel = model<WishlistBoard>("WishlistBoard", wishlistBoardSchema);
