import type { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { HttpError } from "../utils/httpError";

const URL_PATTERN = /^https?:\/\/.+/;

function isNonEmptyString(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
}

export function validateCreateShipmentsBody(request: Request, _response: Response, next: NextFunction): void {
  const { orderId, userId, shippingAddress, items } = request.body as Record<string, unknown>;

  if (typeof orderId !== "string" || !Types.ObjectId.isValid(orderId)) {
    next(new HttpError(400, "orderId is required and must be a valid id."));
    return;
  }

  if (typeof userId !== "string" || !Types.ObjectId.isValid(userId)) {
    next(new HttpError(400, "userId is required and must be a valid id."));
    return;
  }

  if (typeof shippingAddress !== "object" || shippingAddress === null) {
    next(new HttpError(400, "shippingAddress is required."));
    return;
  }

  const { line1, city, state, zip } = shippingAddress as Record<string, unknown>;

  if (
    !isNonEmptyString(line1, 200) ||
    !isNonEmptyString(city, 100) ||
    !isNonEmptyString(state, 100) ||
    !isNonEmptyString(zip, 20)
  ) {
    next(new HttpError(400, "shippingAddress must include non-empty line1, city, state, and zip."));
    return;
  }

  if (!Array.isArray(items) || items.length === 0) {
    next(new HttpError(400, "items is required and must be a non-empty array."));
    return;
  }

  for (const item of items as Record<string, unknown>[]) {
    if (typeof item.productId !== "string" || !Types.ObjectId.isValid(item.productId)) {
      next(new HttpError(400, "Each item requires a valid productId."));
      return;
    }
    if (!isNonEmptyString(item.name, 200)) {
      next(new HttpError(400, "Each item requires a non-empty name."));
      return;
    }
    if (
      item.productImageURL !== undefined &&
      (typeof item.productImageURL !== "string" || !URL_PATTERN.test(item.productImageURL))
    ) {
      next(new HttpError(400, "Each item's productImageURL must be a valid http(s) URL."));
      return;
    }
  }

  next();
}
