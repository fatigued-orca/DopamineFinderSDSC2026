import { useCallback, useEffect, useState } from "react";
import {
  addWishlistItem,
  ApiError,
  createWishlistBoard,
  deleteWishlistBoard,
  deleteWishlistItem,
  getCurrentUserId,
  listWishlistBoards,
  listWishlistItems,
  moveWishlistItem,
  toggleWishlistBoardVisibility,
} from "../api/wishlist";
import type { WishlistBoard, WishlistItemView } from "../types/wishlist";

export function useWishlist() {
  const [userId, setUserId] = useState<string | null>(null);
  const [boards, setBoards] = useState<WishlistBoard[]>([]);
  const [items, setItems] = useState<WishlistItemView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      const currentUserId = await getCurrentUserId();
      setUserId(currentUserId);

      if (!currentUserId) {
        setBoards([]);
        setItems([]);
        setError(null);
        return;
      }

      const [boardList, itemList] = await Promise.all([listWishlistBoards(), listWishlistItems()]);
      setBoards(boardList);
      setItems(itemList);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong loading your wishlist.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createBoard = useCallback(
    async (name: string) => {
      if (!userId) return;
      const board = await createWishlistBoard({ name });
      setBoards((current) => [...current, board]);
      return board;
    },
    [userId],
  );

  const deleteBoard = useCallback(
    async (boardId: string) => {
      if (!userId) return;
      await deleteWishlistBoard(boardId);
      // Items on the deleted board get reassigned to the default board on
      // the backend, so a full refresh is the simplest way to pick that up.
      await refresh();
    },
    [userId, refresh],
  );

  const toggleBoardVisibility = useCallback(
    async (boardId: string, isPublic: boolean) => {
      if (!userId) return;
      const updated = await toggleWishlistBoardVisibility(boardId, { isPublic });
      setBoards((current) => current.map((board) => (board.id === boardId ? updated : board)));
    },
    [userId],
  );

  const addItem = useCallback(
    async (productId: string, boardId?: string) => {
      if (!userId) return;
      const item = await addWishlistItem({ productId, boardId });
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
      const updated = await moveWishlistItem(itemId, { boardId });
      setItems((current) => current.map((item) => (item.id === itemId ? updated : item)));
    },
    [userId],
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      if (!userId) return;
      await deleteWishlistItem(itemId);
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
