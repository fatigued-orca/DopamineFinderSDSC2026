import type { Request, Response } from 'express';
import {
  getUserCurrency as serviceGetUserCurrency,
  getUserExperience as serviceGetUserExperience,
  getUserLevelProgress,
} from '../services/userCurrencyService';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { HttpError } from '../utils/httpError';

// Get user's currency balance
export const getUserCurrencyBalance = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const currencyBalance = await serviceGetUserCurrency(userId);
  response.json({ currencyBalance });
});

// Get user's experience - now accepts userId from URL parameter
export const getUserExperiencePoints = asyncHandler(async (request: Request, response: Response) => {
  const { userId } = request.params;

  if (Array.isArray(userId)) {
    throw new HttpError(400, 'Invalid product id.');
  }
  
  const experience = await serviceGetUserExperience(userId);
  response.json({ experience });
});

// Get the logged-in user's level and progress toward the next level
export const getMyLevelProgress = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const levelProgress = await getUserLevelProgress(userId);
  response.json(levelProgress);
});
