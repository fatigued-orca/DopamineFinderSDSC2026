import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { getCardFlipStatus, playCardFlip } from '../services/cardFlipGameService';
import { asyncHandler } from '../utils/asyncHandler';

export const getStatus = asyncHandler(async (request: Request, response: Response) => {
  response.json(await getCardFlipStatus((request as AuthenticatedRequest).userId));
});

export const play = asyncHandler(async (request: Request, response: Response) => {
  response.json(await playCardFlip(
    (request as AuthenticatedRequest).userId,
    Number(request.body.selectedIndex),
  ));
});
