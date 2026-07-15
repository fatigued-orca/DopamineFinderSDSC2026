import { Schema, model, type HydratedDocument, Types } from "mongoose";

export interface WishlistItem {
  userId: Types.ObjectId;
  boardId: Types.ObjectId;
  productId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type WishlistItemDocument = HydratedDocument<WishlistItem>;

const wishlistItemSchema = new Schema<WishlistItem>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    boardId: { type: Schema.Types.ObjectId, required: true, ref: "WishlistBoard" },
    productId: { type: Schema.Types.ObjectId, required: true, ref: "Product" },
  },
  { timestamps: true },
);

// Enforces "one board at a time": a user can have at most one wishlist
// entry per product, regardless of which board it sits on. Moving a
// product between boards updates this same document's boardId; it never
// creates a second document for the same (userId, productId) pair.
wishlistItemSchema.index({ userId: 1, productId: 1 }, { unique: true });

// Supports "list items on board X for user Y"
wishlistItemSchema.index({ userId: 1, boardId: 1 });

export const WishlistItemModel = model<WishlistItem>("WishlistItem", wishlistItemSchema);
