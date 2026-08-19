import { Router } from 'express';
import { getMyCohortLeaderboard, getMyFriendsLeaderboard } from '../controllers/leaderboardController';
import { requireAuth } from '../middleware/requireAuth';

const leaderboardRoutes = Router();
leaderboardRoutes.use(requireAuth);

leaderboardRoutes.get('/cohort', getMyCohortLeaderboard);
leaderboardRoutes.get('/friends', getMyFriendsLeaderboard);

export { leaderboardRoutes };
