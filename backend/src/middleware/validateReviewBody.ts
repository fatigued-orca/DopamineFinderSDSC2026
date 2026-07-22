import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';

export function validateReviewBody(request: Request, _response: Response, next: NextFunction): void {
	const { rating, review, productId, userId } = request.body as Record<string, unknown>;

	if (typeof rating !== 'number' || rating < 0 || rating > 5) {
		next(new HttpError(400, 'Rating is required and must be a number between 0 and 5.'));
		return;
	}

	if (typeof review !== 'string' || review.trim().length === 0) {
		next(new HttpError(400, 'Review is required and must be a non-empty string.'));
		return;
	}

	if (review.trim().length > 1000) {
		next(new HttpError(400, 'Review must be 1000 characters or fewer.'));
		return;
	}

	if (typeof productId !== 'string' || productId.trim().length === 0) {
		next(new HttpError(400, 'Product ID is required and must be a non-empty string.'));
		return;
	}

	if (typeof userId !== 'string' || userId.trim().length === 0) {
		next(new HttpError(400, 'User ID is required and must be a non-empty string.'));
		return;
	}

	next();
}