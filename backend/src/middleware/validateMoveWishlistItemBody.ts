import type { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { HttpError } from "../utils/httpError";

export function validateMoveWishlistItemBody(request: Request, _response: Response, next: NextFunction): void {
  const { boardId } = request.body as Record<string, unknown>;

  if (typeof boardId !== "string" || !Types.ObjectId.isValid(boardId)) {
    next(new HttpError(400, "A valid boardId is required."));
    return;
  }

  next();
}
