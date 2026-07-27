import { isAxiosError } from "axios";
import { api } from "./axios";
import type { PublicWishlistBoardItems, PublicWishlistBoardsResponse } from "../types/wishlist";
import { ApiError } from "./wishlist";

function toApiError(error: unknown): ApiError {
  if (isAxiosError(error)) {
    const message = (error.response?.data as { error?: string } | undefined)?.error ?? error.message;
    return new ApiError(error.response?.status ?? 0, message);
  }
  return new ApiError(0, "Something went wrong.");
}

export async function listPublicWishlistBoards(userId: string): Promise<PublicWishlistBoardsResponse> {
  try {
    return (await api.get<PublicWishlistBoardsResponse>(`/wishlist/public/users/${userId}/boards`)).data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function getPublicWishlistBoardItems(boardId: string): Promise<PublicWishlistBoardItems> {
  try {
    return (await api.get<PublicWishlistBoardItems>(`/wishlist/public/boards/${boardId}/items`)).data;
  } catch (error) {
    throw toApiError(error);
  }
}
