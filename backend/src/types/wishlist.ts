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
