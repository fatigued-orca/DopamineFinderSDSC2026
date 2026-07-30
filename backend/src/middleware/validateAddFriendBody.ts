import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/httpError";

function isNonEmptyString(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
}

export function validateAddFriendBody(request: Request, _response: Response, next: NextFunction): void {
  const { friendCode } = request.body as Record<string, unknown>;

  if (!isNonEmptyString(friendCode, 8)) {
    next(new HttpError(400, "friendCode is required."));
    return;
  }

  next();
}
