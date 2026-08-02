import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';

function isNonEmptyString(value: unknown, maxLength: number): value is string {
    return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;
}

export function validateShippingAddressBody(request: Request, _response: Response, next: NextFunction): void {
    const { shippingAddress } = request.body as Record<string, unknown>;

    if (typeof shippingAddress !== 'object' || shippingAddress === null) {
        next(new HttpError(400, 'shippingAddress is required.'));
        return;
    }

    const { line1, city, state, zip } = shippingAddress as Record<string, unknown>;

    if (
        !isNonEmptyString(line1, 200) ||
        !isNonEmptyString(city, 100) ||
        !isNonEmptyString(state, 100) ||
        !isNonEmptyString(zip, 20)
    ) {
        next(new HttpError(400, 'shippingAddress must include non-empty line1, city, state, and zip.'));
        return;
    }

    next();
}
