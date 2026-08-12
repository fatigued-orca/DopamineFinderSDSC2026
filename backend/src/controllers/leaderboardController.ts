import type { Request, Response } from 'express';
import { getCohortLeaderboard, getFriendsLeaderboard } from '../services/leaderboardService';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthenticatedRequest } from '../middleware/requireAuth';

// Fetches the logged-in user's active league cohort (baseline 12 people,
// dynamically resized to absorb overflow), sorted by weekly XP, with rank
// and promotion/demotion zone for each member.
export const getMyCohortLeaderboard = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const leaderboard = await getCohortLeaderboard(userId);
  response.json(leaderboard);
});

// Fetches the logged-in user's lifetime leaderboard against their friends,
// sorted by total experience.
export const getMyFriendsLeaderboard = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const leaderboard = await getFriendsLeaderboard(userId);
  response.json(leaderboard);
});
