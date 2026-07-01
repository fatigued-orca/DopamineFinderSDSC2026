import type { RequestHandler } from 'express';
import { HttpError } from '../utils/httpError';

export const notFoundHandler: RequestHandler = (_request, _response, next) => {
	next(new HttpError(404, 'Route not found.'));
};