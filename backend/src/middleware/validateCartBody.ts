import type { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';
import { HttpError } from '../utils/httpError';

function isPositiveInteger(value: unknown): value is number {
	return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

export function validateAddCartItemBody(request: Request, _response: Response, next: NextFunction): void {
	const { productId, quantity } = (request.body ?? {}) as Record<string, unknown>;

	if (typeof productId !== 'string' || !Types.ObjectId.isValid(productId)) {
		next(new HttpError(400, 'productId is required and must be a valid id.'));
		return;
	}

	if (quantity !== undefined && !isPositiveInteger(quantity)) {
		next(new HttpError(400, 'quantity must be a positive integer when provided.'));
		return;
	}

	next();
}

export function validateUpdateCartItemBody(request: Request, _response: Response, next: NextFunction): void {
	const { quantity } = (request.body ?? {}) as Record<string, unknown>;

	if (!isPositiveInteger(quantity)) {
		next(new HttpError(400, 'quantity is required and must be a positive integer.'));
		return;
	}

	next();
}
