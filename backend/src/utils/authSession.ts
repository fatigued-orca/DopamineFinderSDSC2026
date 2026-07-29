import jwt, { type JwtPayload } from 'jsonwebtoken';
import { JWT_SECRET } from '../config';
import { HttpError } from './httpError';

export const SESSION_COOKIE_NAME = 'dpmn_session';
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function createSessionToken(userId: string): string {
  return jwt.sign({}, JWT_SECRET, { subject: userId, expiresIn: '7d' });
}

export function readSessionToken(token: string): string {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;

    if (typeof payload.sub !== 'string') {
      throw new Error('Session has no user id.');
    }

    return payload.sub;
  } catch {
    throw new HttpError(401, 'Authentication required.');
  }
}
