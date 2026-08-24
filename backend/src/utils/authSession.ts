import jwt, { type JwtPayload } from 'jsonwebtoken';
import { JWT_SECRET } from '../config';
import { HttpError } from './httpError';

export const SESSION_COOKIE_NAME = 'dpmn_session';
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export interface SessionIdentity {
  userId: string;
  sessionVersion: number;
}

export function createSessionToken(userId: string, sessionVersion: number): string {
  return jwt.sign({ sessionVersion }, JWT_SECRET, { subject: userId, expiresIn: '7d' });
}

export function readSessionToken(token: string): SessionIdentity {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;

    if (typeof payload.sub !== 'string') {
      throw new Error('Session identity is invalid.');
    }

    // Tokens created before session versioning are version 0. This preserves
    // existing logins while still allowing password resets to invalidate them.
    const sessionVersion = Number.isInteger(payload.sessionVersion) ? payload.sessionVersion : 0;
    return { userId: payload.sub, sessionVersion };
  } catch {
    throw new HttpError(401, 'Authentication required.');
  }
}
