import type { Request, Response } from "express";
import {
  addWishlistItem,
  createWishlistBoard,
  deleteWishlistBoard,
  deleteWishlistItem,
  listWishlistBoards,
  listWishlistItems,
  moveWishlistItem,
  toggleWishlistBoardVisibility,
} from "../services/wishlistService";
import { HttpError } from "../utils/httpError";
import type { AuthenticatedRequest } from "../middleware/requireAuth";

function getUserId(request: Request): string {
  return (request as AuthenticatedRequest).userId;
}

export async function createWishlistBoardHandler(request: Request, response: Response) {
  const board = await createWishlistBoard(getUserId(request), request.body);
  response.status(201).json(board);
}

export async function listWishlistBoardsHandler(request: Request, response: Response) {
  const boards = await listWishlistBoards(getUserId(request));
  response.json(boards);
}

export async function deleteWishlistBoardHandler(request: Request, response: Response) {
  const { boardId } = request.params;

  if (Array.isArray(boardId)) {
    throw new HttpError(400, "Invalid board id.");
  }

  const result = await deleteWishlistBoard(getUserId(request), boardId);
  response.json(result);
}

export async function toggleWishlistBoardVisibilityHandler(request: Request, response: Response) {
  const { boardId } = request.params;

  if (Array.isArray(boardId)) {
    throw new HttpError(400, "Invalid board id.");
  }

  const board = await toggleWishlistBoardVisibility(getUserId(request), boardId, request.body);
  response.json(board);
}

export async function addWishlistItemHandler(request: Request, response: Response) {
  const { item, created } = await addWishlistItem(getUserId(request), request.body);
  response.status(created ? 201 : 200).json(item);
}

export async function listWishlistItemsHandler(request: Request, response: Response) {
  const { boardId } = request.query;

  if (boardId !== undefined && typeof boardId !== "string") {
    throw new HttpError(400, "Invalid boardId.");
  }

  const items = await listWishlistItems(getUserId(request), boardId);
  response.json(items);
}

export async function moveWishlistItemHandler(request: Request, response: Response) {
  const { itemId } = request.params;

  if (Array.isArray(itemId)) {
    throw new HttpError(400, "Invalid item id.");
  }

  const item = await moveWishlistItem(getUserId(request), itemId, request.body);
  response.json(item);
}

export async function deleteWishlistItemHandler(request: Request, response: Response) {
  const { itemId } = request.params;

  if (Array.isArray(itemId)) {
    throw new HttpError(400, "Invalid item id.");
  }

  const result = await deleteWishlistItem(getUserId(request), itemId);
  response.json(result);
}
