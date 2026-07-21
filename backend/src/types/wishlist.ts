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
