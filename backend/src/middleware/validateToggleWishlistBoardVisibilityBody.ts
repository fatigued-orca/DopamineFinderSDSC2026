import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/httpError";

export function validateToggleWishlistBoardVisibilityBody(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  const { isPublic } = request.body as Record<string, unknown>;

  if (typeof isPublic !== "boolean") {
    next(new HttpError(400, "isPublic must be a boolean."));
    return;
  }

  next();
}
