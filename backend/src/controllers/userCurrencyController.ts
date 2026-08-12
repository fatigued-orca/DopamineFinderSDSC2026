import type { Request, Response } from 'express';
import {
  getUserCurrency as serviceGetUserCurrency,
  getUserExperience as serviceGetUserExperience,
} from '../services/userCurrencyService';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { HttpError } from '../utils/httpError';

export const getUserCurrencyBalance = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  response.json({ currencyBalance: await serviceGetUserCurrency(userId) });
});

export const getUserExperiencePoints = asyncHandler(async (request: Request, response: Response) => {
  const { userId } = request.params;
  if (Array.isArray(userId)) throw new HttpError(400, 'Invalid user id.');
  response.json({ experience: await serviceGetUserExperience(userId) });
});
