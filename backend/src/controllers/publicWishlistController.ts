import type { Request, Response } from "express";
import { listPublicWishlistBoards, listPublicWishlistItems } from "../services/wishlistService";
import { HttpError } from "../utils/httpError";

export async function listPublicWishlistBoardsHandler(request: Request, response: Response) {
  const { userId } = request.params;

  if (Array.isArray(userId)) {
    throw new HttpError(400, "Invalid userId.");
  }

  const boards = await listPublicWishlistBoards(userId);
  response.json(boards);
}

export async function getPublicWishlistBoardItemsHandler(request: Request, response: Response) {
  const { boardId } = request.params;

  if (Array.isArray(boardId)) {
    throw new HttpError(400, "Invalid board id.");
  }

  const result = await listPublicWishlistItems(boardId);
  response.json(result);
}
