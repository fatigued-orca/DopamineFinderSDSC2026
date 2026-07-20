import type { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { HttpError } from "../utils/httpError";

export function validateMoveWishlistItemBody(request: Request, _response: Response, next: NextFunction): void {
  const { userId, boardId } = request.body as Record<string, unknown>;

  if (typeof userId !== "string" || !Types.ObjectId.isValid(userId)) {
    next(new HttpError(400, "A valid userId is required."));
    return;
  }

  if (typeof boardId !== "string" || !Types.ObjectId.isValid(boardId)) {
    next(new HttpError(400, "A valid boardId is required."));
    return;
  }

  next();
}
