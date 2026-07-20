import type {
  AddWishlistItemInput,
  CreateWishlistBoardInput,
  MoveWishlistItemInput,
  ToggleWishlistBoardVisibilityInput,
  WishlistBoard,
  WishlistItemView,
} from "../types/wishlist";

const BASE_URL = import.meta.env.VITE_API_URL;

if (!BASE_URL) {
  throw new Error("VITE_API_URL is not set. Add it to your .env file (e.g. VITE_API_URL=http://localhost:3000).");
}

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

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const body = await response.json();
      message = body.error ?? message;
    } catch {
      // response body wasn't JSON — fall back to the status text
    }
    throw new ApiError(response.status, message);
  }

  return response.json() as Promise<T>;
}

export function createWishlistBoard(input: CreateWishlistBoardInput): Promise<WishlistBoard> {
  return request<WishlistBoard>("/api/wishlist/boards", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listWishlistBoards(userId: string): Promise<WishlistBoard[]> {
  return request<WishlistBoard[]>(`/api/wishlist/boards?userId=${encodeURIComponent(userId)}`);
}

export function deleteWishlistBoard(
  boardId: string,
  userId: string,
): Promise<{ deletedBoardId: string; reassignedItemCount: number }> {
  return request(`/api/wishlist/boards/${boardId}?userId=${encodeURIComponent(userId)}`, {
    method: "DELETE",
  });
}

export function toggleWishlistBoardVisibility(
  boardId: string,
  input: ToggleWishlistBoardVisibilityInput,
): Promise<WishlistBoard> {
  return request<WishlistBoard>(`/api/wishlist/boards/${boardId}/visibility`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function addWishlistItem(input: AddWishlistItemInput): Promise<WishlistItemView> {
  return request<WishlistItemView>("/api/wishlist/items", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listWishlistItems(userId: string, boardId?: string): Promise<WishlistItemView[]> {
  const query = new URLSearchParams({ userId });
  if (boardId) {
    query.set("boardId", boardId);
  }
  return request<WishlistItemView[]>(`/api/wishlist/items?${query.toString()}`);
}

export function moveWishlistItem(itemId: string, input: MoveWishlistItemInput): Promise<WishlistItemView> {
  return request<WishlistItemView>(`/api/wishlist/items/${itemId}/board`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteWishlistItem(itemId: string, userId: string): Promise<{ deletedItemId: string }> {
  return request(`/api/wishlist/items/${itemId}?userId=${encodeURIComponent(userId)}`, {
    method: "DELETE",
  });
}
