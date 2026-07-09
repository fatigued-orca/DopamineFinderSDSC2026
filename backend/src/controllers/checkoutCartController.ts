import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { buildCheckoutSummary } from '../services/checkoutCartService';
import { HttpError } from '../utils/httpError';

export const submitCheckout = asyncHandler(async (request: Request, response: Response) => {
    const { items } = request.body as { items?: unknown };

    if (!Array.isArray(items) || items.length === 0) {
        throw new HttpError(400, 'A non-empty items array is required for checkout.');
    }

    const normalizedItems = items.map((item) => {
        if (!item || typeof item !== 'object') {
            throw new HttpError(400, 'Each checkout item must be an object.');
        }

        const record = item as Record<string, unknown>;
        const productId = record.productId;
        const quantity = record.quantity;

        if (typeof productId !== 'string' || productId.trim().length === 0) {
            throw new HttpError(400, 'Each checkout item must include a valid productId.');
        }

        if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) {
            throw new HttpError(400, 'Each checkout item must include a positive integer quantity.');
        }

        return { productId, quantity };
    });

    const summary = await buildCheckoutSummary(normalizedItems);
    response.status(200).json(summary);
});
