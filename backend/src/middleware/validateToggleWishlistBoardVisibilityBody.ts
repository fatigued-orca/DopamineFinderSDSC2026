import type { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { HttpError } from "../utils/httpError";

export function validateToggleWishlistBoardVisibilityBody(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  const { userId, isPublic } = request.body as Record<string, unknown>;

  if (typeof userId !== "string" || !Types.ObjectId.isValid(userId)) {
    next(new HttpError(400, "A valid userId is required."));
    return;
  }

  if (typeof isPublic !== "boolean") {
    next(new HttpError(400, "isPublic must be a boolean."));
    return;
  }

  next();
}
