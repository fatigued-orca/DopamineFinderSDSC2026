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
import { useCurrentUser } from "./useCurrentUser";
import type { WishlistBoard, WishlistItemView } from "../types/wishlist";

interface UseWishlistOptions {
  // When true, boards/items aren't fetched automatically on mount — call
  // the returned ensureLoaded() when the data is actually needed (e.g. a
  // heart menu is opened). Used by PublicWishlistPage so browsing someone
  // else's public boards doesn't always also fetch the viewer's own.
  lazy?: boolean;
}

export function useWishlist(options?: UseWishlistOptions) {
  const { user, isLoading: isUserLoading } = useCurrentUser();
  const userId = user?.id ?? null;
  const lazy = options?.lazy ?? false;

  const [boards, setBoards] = useState<WishlistBoard[]>([]);
  const [items, setItems] = useState<WishlistItemView[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(!lazy);
  const [hasLoadedData, setHasLoadedData] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!userId) {
      setBoards([]);
      setItems([]);
      setError(null);
      setIsDataLoading(false);
      setHasLoadedData(true);
      return;
    }

    try {
      setIsDataLoading(true);
      const [boardList, itemList] = await Promise.all([listWishlistBoards(), listWishlistItems()]);
      setBoards(boardList);
      setItems(itemList);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong loading your wishlist.");
    } finally {
      setIsDataLoading(false);
      setHasLoadedData(true);
    }
  }, [userId]);

  const refresh = useCallback(async () => {
    await loadData();
  }, [loadData]);

  // Non-lazy mode loads immediately once we know who's logged in. Lazy mode
  // waits for an explicit ensureLoaded() call instead.
  useEffect(() => {
    if (isUserLoading || lazy) return;
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUserLoading, userId, lazy]);

  const ensureLoaded = useCallback(() => {
    if (!hasLoadedData && !isUserLoading) {
      loadData();
    }
  }, [hasLoadedData, isUserLoading, loadData]);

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
    isLoading: isUserLoading || isDataLoading,
    error,
    ensureLoaded,
    createBoard,
    deleteBoard,
    toggleBoardVisibility,
    addItem,
    moveItem,
    removeItem,
  };
}
