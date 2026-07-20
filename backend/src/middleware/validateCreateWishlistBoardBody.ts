import type { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { HttpError } from "../utils/httpError";

function isNonEmptyString(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
}

export function validateCreateWishlistBoardBody(request: Request, _response: Response, next: NextFunction): void {
  const { userId, name } = request.body as Record<string, unknown>;

  if (typeof userId !== "string" || !Types.ObjectId.isValid(userId)) {
    next(new HttpError(400, "A valid userId is required."));
    return;
  }

  if (!isNonEmptyString(name, 120)) {
    next(new HttpError(400, "name is required."));
    return;
  }

  next();
}
