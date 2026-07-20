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
  createdAt: string;
  updatedAt: string;
}

export interface CreateWishlistBoardInput {
  userId: string;
  name: string;
}

export interface AddWishlistItemInput {
  userId: string;
  productId: string;
  boardId?: string;
}

export interface MoveWishlistItemInput {
  userId: string;
  boardId: string;
}

export interface ToggleWishlistBoardVisibilityInput {
  userId: string;
  isPublic: boolean;
}
