import type { NextFunction, Request, Response } from 'express';
import { SESSION_COOKIE_NAME, readSessionToken } from '../utils/authSession';
import { HttpError } from '../utils/httpError';

export interface AuthenticatedRequest extends Request {
  userId: string;
}

export function requireAuth(request: Request, _response: Response, next: NextFunction): void {
  const token = request.cookies?.[SESSION_COOKIE_NAME];

  if (typeof token !== 'string') {
    throw new HttpError(401, 'Authentication required.');
  }

  (request as AuthenticatedRequest).userId = readSessionToken(token);
  next();
}
