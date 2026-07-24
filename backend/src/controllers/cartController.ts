import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import {
	addItemToCart,
	clearCartForUser,
	getCartForUser,
	removeItemFromCart,
	updateCartItemQuantity,
} from '../services/cartService';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

function getSingleParam(value: string | string[] | undefined, label: string): string {
	if (typeof value !== 'string') {
		throw new HttpError(400, `Invalid ${label}.`);
	}

	return value;
}

export const getCart = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;
	const cart = await getCartForUser(userId);
	response.json(cart);
});

export const addCartItem = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;
	const result = await addItemToCart(userId, request.body);
	response.status(201).json(result);
});

export const updateCartItem = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;
	const productId = getSingleParam(request.params.productId, 'product id');
	const result = await updateCartItemQuantity(userId, productId, request.body);
	response.json(result);
});

export const removeCartItem = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;
	const productId = getSingleParam(request.params.productId, 'product id');
	const result = await removeItemFromCart(userId, productId);
	response.json(result);
});

export const clearCart = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;
	const result = await clearCartForUser(userId);
	response.json(result);
});
