import { Types } from "mongoose";
import { WishlistBoardModel, type WishlistBoardDocument } from "../models/wishlistBoard";
import { WishlistItemModel, type WishlistItemDocument } from "../models/wishlistItem";
import { ProductModel, type ProductDocument } from "../models/productModel";
import { UserModel } from "../models/user";
import type {
  AddWishlistItemInput,
  CreateWishlistBoardInput,
  MoveWishlistItemInput,
  ToggleWishlistBoardVisibilityInput,
} from "../types/wishlist";
import { HttpError } from "../utils/httpError";

const DEFAULT_BOARD_NAME = "My Wishlist";

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 11000;
}

// Wishlist boards/items reference real Users now — checked on every path
// that creates a new document referencing a userId, the same way productId
// is checked against real Products, never on reads of already-owned data.
async function assertUserExists(userId: string): Promise<void> {
  if (!Types.ObjectId.isValid(userId)) {
    throw new HttpError(400, "Invalid userId.");
  }

  const user = await UserModel.findById(userId).exec();
  if (!user) {
    throw new HttpError(404, "User not found.");
  }
}

async function findOrCreateDefaultBoard(userId: string): Promise<WishlistBoardDocument> {
  const existingDefault = await WishlistBoardModel.findOne({ userId, isDefault: true }).exec();
  if (existingDefault) {
    return existingDefault;
  }

  try {
    return await WishlistBoardModel.create({ userId, name: DEFAULT_BOARD_NAME, isDefault: true });
  } catch (error) {
    // Defense-in-depth: two concurrent first-time writes for a user with no
    // default board yet can both pass the findOne check above before either
    // create lands; the unique partial index rejects the loser, which then
    // just fetches the winner instead of surfacing a 500.
    if (isDuplicateKeyError(error)) {
      const winner = await WishlistBoardModel.findOne({ userId, isDefault: true }).exec();
      if (winner) {
        return winner;
      }
    }
    throw error;
  }
}

// WishlistBoard is sent to the client as this view, never as the raw
// document — Mongoose's default JSON serialization omits the `id` string
// virtual (only `_id`), so callers relying on `board.id` would silently get
// undefined without this, the same reason WishlistItem goes through
// toWishlistItemView instead of being returned directly.
export function toWishlistBoardView(board: WishlistBoardDocument) {
  return {
    id: board.id,
    userId: board.userId,
    name: board.name,
    isDefault: board.isDefault,
    isPublic: board.isPublic,
    createdAt: board.createdAt,
    updatedAt: board.updatedAt,
  };
}

export async function createWishlistBoard(userId: string, input: CreateWishlistBoardInput) {
  await assertUserExists(userId);

  const board = await WishlistBoardModel.create({ userId, name: input.name, isDefault: false });
  return toWishlistBoardView(board);
}

export async function toggleWishlistBoardVisibility(
  userId: string,
  boardId: string,
  input: ToggleWishlistBoardVisibilityInput,
) {
  if (!Types.ObjectId.isValid(boardId)) {
    throw new HttpError(400, "Invalid board id.");
  }

  const board = await WishlistBoardModel.findOneAndUpdate(
    { _id: boardId, userId },
    { isPublic: input.isPublic },
    { returnDocument: "after" },
  ).exec();
  if (!board) {
    throw new HttpError(404, "Board not found.");
  }

  return toWishlistBoardView(board);
}

export async function listWishlistBoards(userId: string) {
  // Every user is guaranteed a default board — create it here (not just
  // lazily on first item-add) so a brand-new user sees "My Wishlist"
  // immediately instead of an empty board list.
  await findOrCreateDefaultBoard(userId);

  const boards = await WishlistBoardModel.find({ userId }).sort({ isDefault: -1, createdAt: 1 }).exec();
  return boards.map(toWishlistBoardView);
}

export async function deleteWishlistBoard(userId: string, boardId: string) {
  if (!Types.ObjectId.isValid(boardId)) {
    throw new HttpError(400, "Invalid board id.");
  }

  const board = await WishlistBoardModel.findOne({ _id: boardId, userId }).exec();
  if (!board) {
    throw new HttpError(404, "Board not found.");
  }

  if (board.isDefault) {
    throw new HttpError(400, "The default board cannot be deleted.");
  }

  const defaultBoard = await findOrCreateDefaultBoard(userId);

  // Reassign, don't delete — the user's wishlisted products stay wishlisted,
  // just moved back under the default board. This can never collide with the
  // {userId, productId} unique index: that index already guarantees each
  // product for a user lives on exactly one board, so a product can never
  // simultaneously exist on both the board being deleted and the default board.
  const { modifiedCount } = await WishlistItemModel.updateMany(
    { userId, boardId: board._id },
    { boardId: defaultBoard._id },
  );

  await WishlistBoardModel.deleteOne({ _id: board._id });

  return { deletedBoardId: board.id, reassignedItemCount: modifiedCount };
}

// WishlistItem only stores a productId reference — display fields are
// resolved from the real Product here rather than snapshotted onto the item.
async function fetchProductsById(productIds: Types.ObjectId[]): Promise<Map<string, ProductDocument>> {
  const products = await ProductModel.find({ _id: { $in: productIds } }).exec();
  return new Map(products.map((product) => [product.id, product]));
}

export function toWishlistItemView(item: WishlistItemDocument, product: ProductDocument | null | undefined) {
  return {
    id: item.id,
    userId: item.userId,
    boardId: item.boardId,
    productId: item.productId,
    productName: product?.name,
    productDescription: product?.description,
    productPrice: product?.price,
    productImageURL: product?.listingImageURL,
    productDepartment: product?.department,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

export async function addWishlistItem(userId: string, input: AddWishlistItemInput) {
  const { productId } = input;

  await assertUserExists(userId);

  if (!Types.ObjectId.isValid(productId)) {
    throw new HttpError(400, "Invalid productId.");
  }

  const product = await ProductModel.findById(productId).exec();
  if (!product) {
    throw new HttpError(404, "Product not found.");
  }

  const existing = await WishlistItemModel.findOne({ userId, productId }).exec();
  if (existing) {
    return { item: toWishlistItemView(existing, product), created: false };
  }

  let targetBoardId: Types.ObjectId;
  if (input.boardId) {
    if (!Types.ObjectId.isValid(input.boardId)) {
      throw new HttpError(400, "Invalid boardId.");
    }
    const board = await WishlistBoardModel.findOne({ _id: input.boardId, userId }).exec();
    if (!board) {
      throw new HttpError(404, "Board not found.");
    }
    targetBoardId = board._id;
  } else {
    targetBoardId = (await findOrCreateDefaultBoard(userId))._id;
  }

  try {
    const created = await WishlistItemModel.create({ userId, productId, boardId: targetBoardId });
    return { item: toWishlistItemView(created, product), created: true };
  } catch (error) {
    // Defense-in-depth: two concurrent adds for the same user+product can
    // both pass the findOne check above before either write lands; the
    // unique index rejects the loser, and we fall back to the same
    // idempotent-success behavior instead of surfacing a 500.
    if (isDuplicateKeyError(error)) {
      const existingAfterRace = await WishlistItemModel.findOne({ userId, productId }).exec();
      if (existingAfterRace) {
        return { item: toWishlistItemView(existingAfterRace, product), created: false };
      }
    }
    throw error;
  }
}

export async function listWishlistItems(userId: string, boardId?: string) {
  const filter: Record<string, unknown> = { userId };
  if (boardId) {
    if (!Types.ObjectId.isValid(boardId)) {
      throw new HttpError(400, "Invalid boardId.");
    }
    filter.boardId = boardId;
  }

  const items = await WishlistItemModel.find(filter).sort({ createdAt: -1 }).exec();
  const products = await fetchProductsById(items.map((item) => item.productId));

  return items.map((item) => toWishlistItemView(item, products.get(item.productId.toString())));
}

export async function moveWishlistItem(userId: string, itemId: string, input: MoveWishlistItemInput) {
  if (!Types.ObjectId.isValid(itemId)) {
    throw new HttpError(400, "Invalid item id.");
  }

  const { boardId } = input;

  const board = await WishlistBoardModel.findOne({ _id: boardId, userId }).exec();
  if (!board) {
    throw new HttpError(404, "Board not found.");
  }

  const item = await WishlistItemModel.findOneAndUpdate(
    { _id: itemId, userId },
    { boardId: board._id },
    { returnDocument: "after" },
  ).exec();
  if (!item) {
    throw new HttpError(404, "Wishlist item not found.");
  }

  const product = await ProductModel.findById(item.productId).exec();
  return toWishlistItemView(item, product);
}

export async function deleteWishlistItem(userId: string, itemId: string) {
  if (!Types.ObjectId.isValid(itemId)) {
    throw new HttpError(400, "Invalid item id.");
  }

  const item = await WishlistItemModel.findOneAndDelete({ _id: itemId, userId }).exec();
  if (!item) {
    throw new HttpError(404, "Wishlist item not found.");
  }

  return { deletedItemId: item.id };
}

export async function listPublicWishlistBoards(ownerUserId: string) {
  if (!Types.ObjectId.isValid(ownerUserId)) {
    throw new HttpError(400, "Invalid userId.");
  }

  const owner = await UserModel.findById(ownerUserId).exec();
  if (!owner) {
    throw new HttpError(404, "User not found.");
  }

  const boards = await WishlistBoardModel.find({ userId: ownerUserId, isPublic: true })
    .sort({ isDefault: -1, createdAt: 1 })
    .exec();

  return {
    owner: { id: owner.id, name: owner.name ?? null },
    boards: boards.map(toWishlistBoardView),
  };
}

async function findPublicBoardOrThrow(boardId: string): Promise<WishlistBoardDocument> {
  if (!Types.ObjectId.isValid(boardId)) {
    throw new HttpError(400, "Invalid board id.");
  }

  const board = await WishlistBoardModel.findOne({ _id: boardId, isPublic: true }).exec();
  if (!board) {
    // Same 404 whether the board doesn't exist or exists but is private —
    // never leaks which, same convention as the owner-scoped queries above.
    throw new HttpError(404, "Board not found or is no longer public.");
  }

  return board;
}

export async function listPublicWishlistItems(boardId: string) {
  const board = await findPublicBoardOrThrow(boardId);

  const items = await WishlistItemModel.find({ boardId: board._id }).sort({ createdAt: -1 }).exec();
  const products = await fetchProductsById(items.map((item) => item.productId));

  return {
    board: toWishlistBoardView(board),
    items: items.map((item) => toWishlistItemView(item, products.get(item.productId.toString()))),
  };
}
