import type { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';
import { HttpError } from '../utils/httpError';

function isNonEmptyString(value: unknown, maxLength: number): value is string {
    return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;
}

// Shared shape check for both creating an order and adding shipments to one
// — same inputs (shippingAddress + items) produce Shipments either way.
function validateOrderShipmentsBody(request: Request, next: NextFunction): boolean {
    const { shippingAddress, items } = request.body as Record<string, unknown>;

    if (typeof shippingAddress !== 'object' || shippingAddress === null) {
        next(new HttpError(400, 'shippingAddress is required.'));
        return false;
    }

    const { line1, city, state, zip } = shippingAddress as Record<string, unknown>;

    if (
        !isNonEmptyString(line1, 200) ||
        !isNonEmptyString(city, 100) ||
        !isNonEmptyString(state, 100) ||
        !isNonEmptyString(zip, 20)
    ) {
        next(new HttpError(400, 'shippingAddress must include non-empty line1, city, state, and zip.'));
        return false;
    }

    if (!Array.isArray(items) || items.length === 0) {
        next(new HttpError(400, 'items is required and must be a non-empty array.'));
        return false;
    }

    for (const item of items as Record<string, unknown>[]) {
        if (typeof item.productId !== 'string' || !Types.ObjectId.isValid(item.productId)) {
            next(new HttpError(400, 'Each item requires a valid productId.'));
            return false;
        }

        if (typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity < 1) {
            next(new HttpError(400, 'Each item requires a quantity that is a positive integer.'));
            return false;
        }
    }

    return true;
}

export function validateCreateOrderBody(request: Request, _response: Response, next: NextFunction): void {
    if (validateOrderShipmentsBody(request, next)) {
        next();
    }
}

export function validateAddOrderShipmentsBody(request: Request, _response: Response, next: NextFunction): void {
    if (validateOrderShipmentsBody(request, next)) {
        next();
    }
}
