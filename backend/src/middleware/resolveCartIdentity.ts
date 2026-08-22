import type { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';
import { SESSION_COOKIE_NAME, readSessionToken } from '../utils/authSession';
import { GUEST_COOKIE_NAME, GUEST_MAX_AGE_MS, createGuestToken, readGuestToken } from '../utils/guestSession';
import { UserModel } from '../models/user';

export interface CartIdentityRequest extends Request {
  userId: string;
  isGuest: boolean;
}

function setGuestCookie(response: Response, guestId: string): void {
  response.cookie(GUEST_COOKIE_NAME, createGuestToken(guestId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: GUEST_MAX_AGE_MS,
    path: '/',
  });
}

// Unlike requireAuth, this never rejects the request — it resolves a real
// user id when logged in, otherwise a persistent guest id, so cart/checkout
// routes work identically for both without a fork in cartController/cartService.
export async function resolveCartIdentity(request: Request, response: Response, next: NextFunction): Promise<void> {
  const sessionToken = request.cookies?.[SESSION_COOKIE_NAME];

  if (typeof sessionToken === 'string') {
    try {
      const identity = readSessionToken(sessionToken);
      const user = await UserModel.findById(identity.userId).select({ sessionVersion: 1 }).lean().exec();
      if (user && (user.sessionVersion ?? 0) === identity.sessionVersion) {
        (request as CartIdentityRequest).userId = identity.userId;
        (request as CartIdentityRequest).isGuest = false;
        next();
        return;
      }
    } catch {
      // Fall through to guest resolution below.
    }
  }

  const guestToken = request.cookies?.[GUEST_COOKIE_NAME];
  const existingGuestId = typeof guestToken === 'string' ? readGuestToken(guestToken) : null;
  const guestId = existingGuestId ?? new Types.ObjectId().toString();

  if (!existingGuestId) {
    setGuestCookie(response, guestId);
  }

  (request as CartIdentityRequest).userId = guestId;
  (request as CartIdentityRequest).isGuest = true;
  next();
}
