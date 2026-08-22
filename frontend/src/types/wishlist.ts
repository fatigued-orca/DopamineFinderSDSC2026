// The exact shape returned by every /api/wishlist/boards endpoint.
export interface WishlistBoard {
  id: string;
  userId: string;
  name: string;
  isDefault: boolean;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

// The exact shape returned by every /api/wishlist/items endpoint
// (toWishlistItemView on the backend). Dates arrive as ISO strings over
// JSON, not Date objects.
export interface WishlistItemView {
  id: string;
  userId: string;
  boardId: string;
  productId: string;
  // Resolved live from the real Product by the backend, not stored on the
  // item — undefined if the referenced product no longer exists.
  productName?: string;
  productDescription?: string;
  productPrice?: number;
  productImageURL?: string;
  productDepartment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWishlistBoardInput {
  name: string;
}

export interface AddWishlistItemInput {
  productId: string;
  boardId?: string;
}

export interface MoveWishlistItemInput {
  boardId: string;
}

export interface ToggleWishlistBoardVisibilityInput {
  isPublic: boolean;
}

// Response shape of GET /api/wishlist/public/boards/:boardId/items.
export interface PublicWishlistBoardItems {
  board: WishlistBoard;
  items: WishlistItemView[];
}

// Response shape of GET /api/wishlist/public/users/:userId/boards.
export interface PublicWishlistBoardsResponse {
  owner: { id: string; name: string | null };
  boards: WishlistBoard[];
}
