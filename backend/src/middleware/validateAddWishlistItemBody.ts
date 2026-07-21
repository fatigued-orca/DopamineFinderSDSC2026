import type { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { HttpError } from "../utils/httpError";

export function validateAddWishlistItemBody(request: Request, _response: Response, next: NextFunction): void {
  const { productId, boardId } = request.body as Record<string, unknown>;

  if (typeof productId !== "string" || !Types.ObjectId.isValid(productId)) {
    next(new HttpError(400, "A valid productId is required."));
    return;
  }

  if (boardId !== undefined && (typeof boardId !== "string" || !Types.ObjectId.isValid(boardId))) {
    next(new HttpError(400, "boardId must be a valid id when provided."));
    return;
  }

  next();
}
