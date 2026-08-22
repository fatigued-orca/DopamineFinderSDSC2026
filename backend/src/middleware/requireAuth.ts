import type { NextFunction, Request, Response } from 'express';
import { SESSION_COOKIE_NAME, readSessionToken } from '../utils/authSession';
import { HttpError } from '../utils/httpError';
import { UserModel } from '../models/user';

export interface AuthenticatedRequest extends Request {
  userId: string;
}

export async function requireAuth(request: Request, _response: Response, next: NextFunction): Promise<void> {
  const token = request.cookies?.[SESSION_COOKIE_NAME];

  if (typeof token !== 'string') {
    throw new HttpError(401, 'Authentication required.');
  }

  const identity = readSessionToken(token);
  const user = await UserModel.findById(identity.userId).select({ sessionVersion: 1 }).lean().exec();

  if (!user || (user.sessionVersion ?? 0) !== identity.sessionVersion) {
    throw new HttpError(401, 'Authentication required.');
  }

  (request as AuthenticatedRequest).userId = identity.userId;
  next();
}
