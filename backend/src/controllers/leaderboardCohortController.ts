import type { Request, Response } from 'express';
import { LeaderboardCohortModel } from '../models/leaderboardCohort';
import { UserModel } from '../models/user';
import { asyncHandler } from '../utils/asyncHandler';

// Fetches all leaderboard cohorts with cohort ID, league, and list of user names
export const getAllLeaderboardCohorts = asyncHandler(async (request: Request, response: Response) => {
  // Get all leaderboard cohorts
  console.log('entered getAllLeaderboardCohorts');
  const cohorts = await LeaderboardCohortModel.find().sort({ createdAt: -1 }).exec();
  
  // For each cohort, fetch user names
  const cohortsWithUsers = await Promise.all(
    cohorts.map(async (cohort) => {
      // Get user names for all users in this cohort
      const users = await UserModel.find({ _id: { $in: cohort.userIds } }).select('name').exec();
      const userNames = users.map(user => user.name || 'Anonymous');
      
      return {
        cohortId: cohort._id.toString(),
        league: cohort.tier,
        userNames: userNames,
        expireDate: cohort.expireDate ?? new Date(cohort.createdAt.getTime() + 7 * 24 * 60 * 60 * 1000),
      };
    })
  );
  
  response.json(cohortsWithUsers);
});