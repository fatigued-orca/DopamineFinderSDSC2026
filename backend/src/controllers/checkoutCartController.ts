import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { addItemToCart, buildCheckoutSummary, getCartItems, removeItemFromCart } from '../services/checkoutCartService';
import { HttpError } from '../utils/httpError';

export const addCartItem = asyncHandler(async (request: Request, response: Response) => {
    const { productId, quantity } = request.body as Record<string, unknown>;

    if (typeof productId !== 'string' || productId.trim().length === 0) {
        throw new HttpError(400, 'productId is required.');
    }

    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) {
        throw new HttpError(400, 'quantity must be a positive integer.');
    }

    const updatedCart = addItemToCart({ productId, quantity });
    response.status(201).json(updatedCart);
});

export const removeCartItem = asyncHandler(async (request: Request, response: Response) => {
    const { productId } = request.params;

    if (Array.isArray(productId)) {
        throw new HttpError(400, 'Invalid product id.');
    }

    const updatedCart = removeItemFromCart(productId);
    response.json(updatedCart);
});

export const getCart = asyncHandler(async (_request: Request, response: Response) => {
    response.json(getCartItems());
});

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
