import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';

export function validateTrainingNoteBody(request: Request, _response: Response, next: NextFunction): void {
	const { title, content } = request.body as Record<string, unknown>;

	if (typeof title !== 'string' || title.trim().length === 0) {
		next(new HttpError(400, 'Title is required and must be a non-empty string.'));
		return;
	}

	if (title.trim().length > 120) {
		next(new HttpError(400, 'Title must be 120 characters or fewer.'));
		return;
	}

	if (typeof content !== 'string' || content.trim().length === 0) {
		next(new HttpError(400, 'Content is required and must be a non-empty string.'));
		return;
	}

	if (content.trim().length > 1000) {
		next(new HttpError(400, 'Content must be 1000 characters or fewer.'));
		return;
	}

	next();
}