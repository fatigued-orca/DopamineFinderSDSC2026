import type { Request, Response } from 'express';
import {
  claimDailyCardFlipReward as serviceClaimDailyCardFlipReward,
  addCurrency as serviceAddCurrency,
  addExperience as serviceAddExperience,
  getUserCurrency as serviceGetUserCurrency,
  getUserExperience as serviceGetUserExperience,
} from '../services/userCurrencyService';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { HttpError } from '../utils/httpError';

// Add currency to user (can accept negative values for spending)
export const addCurrencyToUser = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const amount = Number(request.body.amount);
  
  if (isNaN(amount)) {
    response.status(400).json({ error: 'Invalid amount provided' });
    return;
  }
  
  const newBalance = await serviceAddCurrency(userId, amount);
  response.json({ currencyBalance: newBalance });
});

// Add experience to user (never accepts negative values)
export const addExperienceToUser = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const amount = Number(request.body.amount);
  
  if (isNaN(amount) || amount < 0) {
    response.status(400).json({ error: 'Invalid amount provided. Amount must be a positive number.' });
    return;
  }
  
  const newExperience = await serviceAddExperience(userId, amount);
  response.json({ experience: newExperience });
});

// Get user's currency balance
export const getUserCurrencyBalance = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const currencyBalance = await serviceGetUserCurrency(userId);
  response.json({ currencyBalance });
});

export const claimDailyCardFlipReward = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const { roundExpiresAt } = request.body as { roundExpiresAt?: unknown };

  if (typeof roundExpiresAt !== 'string') {
    throw new HttpError(400, 'roundExpiresAt is required.');
  }

  response.json(await serviceClaimDailyCardFlipReward(userId, roundExpiresAt));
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
