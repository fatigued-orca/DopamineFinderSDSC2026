import type { Request, Response } from "express";
import { Types } from "mongoose";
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

function requireUserIdQueryParam(value: unknown): string {
  if (typeof value !== "string" || !Types.ObjectId.isValid(value)) {
    throw new HttpError(400, "A valid userId query parameter is required.");
  }
  return value;
}

export async function createWishlistBoardHandler(request: Request, response: Response) {
  const board = await createWishlistBoard(request.body);
  response.status(201).json(board);
}

export async function listWishlistBoardsHandler(request: Request, response: Response) {
  const userId = requireUserIdQueryParam(request.query.userId);
  const boards = await listWishlistBoards(userId);
  response.json(boards);
}

export async function deleteWishlistBoardHandler(request: Request, response: Response) {
  const userId = requireUserIdQueryParam(request.query.userId);
  const { boardId } = request.params;

  if (Array.isArray(boardId)) {
    throw new HttpError(400, "Invalid board id.");
  }

  const result = await deleteWishlistBoard(userId, boardId);
  response.json(result);
}

export async function toggleWishlistBoardVisibilityHandler(request: Request, response: Response) {
  const { boardId } = request.params;

  if (Array.isArray(boardId)) {
    throw new HttpError(400, "Invalid board id.");
  }

  const board = await toggleWishlistBoardVisibility(boardId, request.body);
  response.json(board);
}

export async function addWishlistItemHandler(request: Request, response: Response) {
  const { item, created } = await addWishlistItem(request.body);
  response.status(created ? 201 : 200).json(item);
}

export async function listWishlistItemsHandler(request: Request, response: Response) {
  const userId = requireUserIdQueryParam(request.query.userId);
  const { boardId } = request.query;

  if (boardId !== undefined && typeof boardId !== "string") {
    throw new HttpError(400, "Invalid boardId.");
  }

  const items = await listWishlistItems(userId, boardId);
  response.json(items);
}

export async function moveWishlistItemHandler(request: Request, response: Response) {
  const { itemId } = request.params;

  if (Array.isArray(itemId)) {
    throw new HttpError(400, "Invalid item id.");
  }

  const item = await moveWishlistItem(itemId, request.body);
  response.json(item);
}

export async function deleteWishlistItemHandler(request: Request, response: Response) {
  const userId = requireUserIdQueryParam(request.query.userId);
  const { itemId } = request.params;

  if (Array.isArray(itemId)) {
    throw new HttpError(400, "Invalid item id.");
  }

  const result = await deleteWishlistItem(userId, itemId);
  response.json(result);
}
