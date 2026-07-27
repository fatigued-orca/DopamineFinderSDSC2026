import { Router } from "express";
import {
  addWishlistItemHandler,
  createWishlistBoardHandler,
  deleteWishlistBoardHandler,
  deleteWishlistItemHandler,
  listWishlistBoardsHandler,
  listWishlistItemsHandler,
  moveWishlistItemHandler,
  toggleWishlistBoardVisibilityHandler,
} from "../controllers/wishlistController";
import { validateAddWishlistItemBody } from "../middleware/validateAddWishlistItemBody";
import { validateCreateWishlistBoardBody } from "../middleware/validateCreateWishlistBoardBody";
import { validateMoveWishlistItemBody } from "../middleware/validateMoveWishlistItemBody";
import { validateToggleWishlistBoardVisibilityBody } from "../middleware/validateToggleWishlistBoardVisibilityBody";
import { requireAuth } from "../middleware/requireAuth";

const wishlistRoutes = Router();

wishlistRoutes.post("/boards", requireAuth, validateCreateWishlistBoardBody, createWishlistBoardHandler);
wishlistRoutes.get("/boards", requireAuth, listWishlistBoardsHandler);
wishlistRoutes.delete("/boards/:boardId", requireAuth, deleteWishlistBoardHandler);
wishlistRoutes.patch(
  "/boards/:boardId/visibility",
  requireAuth,
  validateToggleWishlistBoardVisibilityBody,
  toggleWishlistBoardVisibilityHandler,
);

wishlistRoutes.post("/items", requireAuth, validateAddWishlistItemBody, addWishlistItemHandler);
wishlistRoutes.get("/items", requireAuth, listWishlistItemsHandler);
wishlistRoutes.patch("/items/:itemId/board", requireAuth, validateMoveWishlistItemBody, moveWishlistItemHandler);
wishlistRoutes.delete("/items/:itemId", requireAuth, deleteWishlistItemHandler);

export { wishlistRoutes };
