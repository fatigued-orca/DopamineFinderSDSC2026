import { isAxiosError } from "axios";
import { api } from "./axios";
import type {
  AddWishlistItemInput,
  CreateWishlistBoardInput,
  MoveWishlistItemInput,
  ToggleWishlistBoardVisibilityInput,
  WishlistBoard,
  WishlistItemView,
} from "../types/wishlist";

// Thrown whenever the backend responds with a non-2xx status. Carries the
// HTTP status code plus whatever message the backend put in { error }
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function toApiError(error: unknown): ApiError {
  if (isAxiosError(error)) {
    const message = (error.response?.data as { error?: string } | undefined)?.error ?? error.message;
    return new ApiError(error.response?.status ?? 0, message);
  }
  return new ApiError(0, "Something went wrong.");
}

// Resolves the current logged-in user's id from the login feature's
// existing session cookie via GET /auth/me. Returns null if the cookie is
// missing/expired (401) rather than throwing, since "not logged in" is an
// expected state here, not an error.
export async function getCurrentUserId(): Promise<string | null> {
  try {
    const { data } = await api.get<{ id: string }>("/auth/me");
    return data.id;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) {
      return null;
    }
    throw toApiError(error);
  }
}

export async function createWishlistBoard(input: CreateWishlistBoardInput): Promise<WishlistBoard> {
  try {
    return (await api.post<WishlistBoard>("/wishlist/boards", input)).data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function listWishlistBoards(): Promise<WishlistBoard[]> {
  try {
    return (await api.get<WishlistBoard[]>("/wishlist/boards")).data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function deleteWishlistBoard(
  boardId: string,
): Promise<{ deletedBoardId: string; reassignedItemCount: number }> {
  try {
    return (await api.delete(`/wishlist/boards/${boardId}`)).data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function toggleWishlistBoardVisibility(
  boardId: string,
  input: ToggleWishlistBoardVisibilityInput,
): Promise<WishlistBoard> {
  try {
    return (await api.patch<WishlistBoard>(`/wishlist/boards/${boardId}/visibility`, input)).data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function addWishlistItem(input: AddWishlistItemInput): Promise<WishlistItemView> {
  try {
    return (await api.post<WishlistItemView>("/wishlist/items", input)).data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function listWishlistItems(boardId?: string): Promise<WishlistItemView[]> {
  try {
    return (await api.get<WishlistItemView[]>("/wishlist/items", { params: boardId ? { boardId } : undefined })).data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function moveWishlistItem(itemId: string, input: MoveWishlistItemInput): Promise<WishlistItemView> {
  try {
    return (await api.patch<WishlistItemView>(`/wishlist/items/${itemId}/board`, input)).data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function deleteWishlistItem(itemId: string): Promise<{ deletedItemId: string }> {
  try {
    return (await api.delete(`/wishlist/items/${itemId}`)).data;
  } catch (error) {
    throw toApiError(error);
  }
}
