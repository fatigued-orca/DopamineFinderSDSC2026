import type { Request, Response } from 'express';
import {
  changePassword,
  getUserById,
  loginUser,
  registerUser,
  requestPasswordReset,
} from '../services/authService';
import { mergeGuestCartIntoUserCart } from '../services/cartMergeService';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_MS, createSessionToken } from '../utils/authSession';
import { GUEST_COOKIE_NAME, readGuestToken } from '../utils/guestSession';

function setSessionCookie(response: Response, userId: string, sessionVersion: number): void {
  response.cookie(SESSION_COOKIE_NAME, createSessionToken(userId, sessionVersion), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_MAX_AGE_MS,
    path: '/',
  });
}

// A guest may have added items to a cart (keyed by a guest cookie id) before
// logging in — fold those into their real account's cart so they aren't
// silently lost now that checkout requires an account.
async function adoptGuestCart(request: Request, response: Response, userId: string): Promise<void> {
  const guestToken = request.cookies?.[GUEST_COOKIE_NAME];
  const guestId = typeof guestToken === 'string' ? readGuestToken(guestToken) : null;

  if (!guestId) {
    return;
  }

  await mergeGuestCartIntoUserCart(guestId, userId);
  response.clearCookie(GUEST_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
}

export const register = asyncHandler(async (request: Request, response: Response) => {
  const user = await registerUser(request.body);
  setSessionCookie(response, user.id, user.sessionVersion);
  await adoptGuestCart(request, response, user.id);
  const { sessionVersion: _sessionVersion, ...publicUser } = user;
  response.status(201).json(publicUser);
});

export const login = asyncHandler(async (request: Request, response: Response) => {
  const user = await loginUser(request.body);
  setSessionCookie(response, user.id, user.sessionVersion);
  await adoptGuestCart(request, response, user.id);
  const { sessionVersion: _sessionVersion, ...publicUser } = user;
  response.json(publicUser);
});

export const getCurrentUser = asyncHandler(async (request: Request, response: Response) => {
  const user = await getUserById((request as AuthenticatedRequest).userId);
  response.json(user);
});

export const logout = asyncHandler(async (_request: Request, response: Response) => {
  response.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  response.status(204).send();
});

export const forgotPassword = asyncHandler(async (request: Request, response: Response) => {
  await requestPasswordReset(request.body.email);
  response.json({ message: 'If this email exists, a reset link will be sent.' });
});

export const resetPassword = asyncHandler(async (request: Request, response: Response) => {
  const user = await changePassword(request.body);
  setSessionCookie(response, user.id, user.sessionVersion);
  const { sessionVersion: _sessionVersion, ...publicUser } = user;
  response.json(publicUser);
});
