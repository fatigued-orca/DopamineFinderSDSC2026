import type { NextFunction, Request, Response } from 'express';
import { DEPARTMENT_TYPES } from '../types/productTypes';
import { HttpError } from '../utils/httpError';

export function validateProductBody(request: Request, _response: Response, next: NextFunction): void {
	const { name, description, price, listingImageURL, department } = request.body as Record<string, unknown>;

	if (typeof name !== 'string' || name.trim().length === 0) {
		next(new HttpError(400, 'Name is required and must be a non-empty string.'));
		return;
	}

	if (name.trim().length > 120) {
		next(new HttpError(400, 'Name must be 120 characters or fewer.'));
		return;
	}

	if (typeof description !== 'string' || description.trim().length === 0) {
		next(new HttpError(400, 'Description is required and must be a non-empty string.'));
		return;
	}

	if (description.trim().length > 1000) {
		next(new HttpError(400, 'Description must be 1000 characters or fewer.'));
		return;
	}

	if (typeof price !== 'number' || Number.isNaN(price) || price < 0) {
		next(new HttpError(400, 'Price is required and must be a number greater than or equal to 0.'));
		return;
	}

	const roundedPrice = Math.round((price + Number.EPSILON) * 100) / 100;

	if (roundedPrice !== price) {
		next(new HttpError(400, 'Price cannot have more than two decimal places.'));
		return;
	}

	if (listingImageURL !== undefined) {
		if (typeof listingImageURL !== 'string' || listingImageURL.trim().length === 0) {
			next(new HttpError(400, 'listingImageURL must be a non-empty string when provided.'));
			return;
		}

		try {
			const parsedUrl = new URL(listingImageURL.trim());

			if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
				next(new HttpError(400, 'listingImageURL must use http or https.'));
				return;
			}
		} catch {
			next(new HttpError(400, 'listingImageURL must be a valid URL.'));
			return;
		}
	}

	if (typeof department !== 'string' || department.trim().length === 0) {
		next(new HttpError(400, 'Department is required and must be a non-empty string.'));
		return;
	}

	if (!DEPARTMENT_TYPES.includes(department.trim() as (typeof DEPARTMENT_TYPES)[number])) {
		next(new HttpError(400, 'Department must be one of the allowed department types.'));
		return;
	}

	next();
}
