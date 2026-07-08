import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';

function isOptionalNonEmptyString(value: unknown, maxLength: number): value is string {
	return value === undefined || (typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength);
}

export function validateProfileBody(request: Request, _response: Response, next: NextFunction): void {
	const { firstName, lastName, username, email } = request.body as Record<string, unknown>;

	if (!isOptionalNonEmptyString(firstName, 30)) {
		next(new HttpError(400, 'firstName must be a non-empty string 30 characters or fewer when provided.'));
		return;
	}

	if (!isOptionalNonEmptyString(lastName, 30)) {
		next(new HttpError(400, 'lastName must be a non-empty string 30 characters or fewer when provided.'));
		return;
	}

	if (!isOptionalNonEmptyString(username, 30)) {
		next(new HttpError(400, 'username must be a non-empty string 30 characters or fewer when provided.'));
		return;
	}

	if (!isOptionalNonEmptyString(email, 100)) {
		next(new HttpError(400, 'email must be a non-empty string 100 characters or fewer when provided.'));
		return;
	}

	if (typeof email === 'string' && !email.includes('@')) {
		next(new HttpError(400, 'email must be a valid email address.'));
		return;
	}

	next();
}