import { useCallback, useEffect, useState } from "react";
import {
  addWishlistItem,
  ApiError,
  createWishlistBoard,
  deleteWishlistBoard,
  deleteWishlistItem,
  listWishlistBoards,
  listWishlistItems,
  moveWishlistItem,
  toggleWishlistBoardVisibility,
} from "../api/wishlist";
import type { WishlistBoard, WishlistItemView } from "../types/wishlist";

// Mirrors what feature/login-auth's Login page stores after a successful
// login: localStorage.setItem("user", JSON.stringify(response.data)).
function getCurrentUserId(): string | null {
  const raw = localStorage.getItem("user");
  if (!raw) {
    return null;
  }
  return (JSON.parse(raw) as { id: string }).id;
}

export function useWishlist() {
  const [userId] = useState(getCurrentUserId);
  const [boards, setBoards] = useState<WishlistBoard[]>([]);
  const [items, setItems] = useState<WishlistItemView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const [boardList, itemList] = await Promise.all([listWishlistBoards(userId), listWishlistItems(userId)]);
      setBoards(boardList);
      setItems(itemList);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong loading your wishlist.");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createBoard = useCallback(
    async (name: string) => {
      if (!userId) return;
      const board = await createWishlistBoard({ userId, name });
      setBoards((current) => [...current, board]);
      return board;
    },
    [userId],
  );

  const deleteBoard = useCallback(
    async (boardId: string) => {
      if (!userId) return;
      await deleteWishlistBoard(boardId, userId);
      // Items on the deleted board get reassigned to the default board on
      // the backend, so a full refresh is the simplest way to pick that up.
      await refresh();
    },
    [userId, refresh],
  );

  const toggleBoardVisibility = useCallback(
    async (boardId: string, isPublic: boolean) => {
      if (!userId) return;
      const updated = await toggleWishlistBoardVisibility(boardId, { userId, isPublic });
      setBoards((current) => current.map((board) => (board.id === boardId ? updated : board)));
    },
    [userId],
  );

  const addItem = useCallback(
    async (productId: string, boardId?: string) => {
      if (!userId) return;
      const item = await addWishlistItem({ userId, productId, boardId });
      setItems((current) => {
        const withoutExisting = current.filter((existing) => existing.id !== item.id);
        return [...withoutExisting, item];
      });
      return item;
    },
    [userId],
  );

  const moveItem = useCallback(
    async (itemId: string, boardId: string) => {
      if (!userId) return;
      const updated = await moveWishlistItem(itemId, { userId, boardId });
      setItems((current) => current.map((item) => (item.id === itemId ? updated : item)));
    },
    [userId],
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      if (!userId) return;
      await deleteWishlistItem(itemId, userId);
      setItems((current) => current.filter((item) => item.id !== itemId));
    },
    [userId],
  );

  return {
    userId,
    boards,
    items,
    isLoading,
    error,
    createBoard,
    deleteBoard,
    toggleBoardVisibility,
    addItem,
    moveItem,
    removeItem,
  };
}
