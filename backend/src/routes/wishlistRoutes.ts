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

const wishlistRoutes = Router();

wishlistRoutes.post("/boards", validateCreateWishlistBoardBody, createWishlistBoardHandler);
wishlistRoutes.get("/boards", listWishlistBoardsHandler);
wishlistRoutes.delete("/boards/:boardId", deleteWishlistBoardHandler);
wishlistRoutes.patch(
  "/boards/:boardId/visibility",
  validateToggleWishlistBoardVisibilityBody,
  toggleWishlistBoardVisibilityHandler,
);

wishlistRoutes.post("/items", validateAddWishlistItemBody, addWishlistItemHandler);
wishlistRoutes.get("/items", listWishlistItemsHandler);
wishlistRoutes.patch("/items/:itemId/board", validateMoveWishlistItemBody, moveWishlistItemHandler);
wishlistRoutes.delete("/items/:itemId", deleteWishlistItemHandler);

export { wishlistRoutes };
