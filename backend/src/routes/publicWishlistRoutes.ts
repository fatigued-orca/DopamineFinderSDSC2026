import { Router } from "express";
import {
  getPublicWishlistBoardItemsHandler,
  listPublicWishlistBoardsHandler,
} from "../controllers/publicWishlistController";

const publicWishlistRoutes = Router();

// Intentionally no requireAuth anywhere in this router — public data, no
// viewer identity needed.
publicWishlistRoutes.get("/users/:userId/boards", listPublicWishlistBoardsHandler);
publicWishlistRoutes.get("/boards/:boardId/items", getPublicWishlistBoardItemsHandler);

export { publicWishlistRoutes };
