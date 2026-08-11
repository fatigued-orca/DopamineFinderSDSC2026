import { Router } from 'express';
import {
  addExperienceToUser,
  claimDailyCardFlipReward,
  getUserCurrencyBalance,
  getUserExperiencePoints,
} from '../controllers/userCurrencyController';
import { requireAuth } from '../middleware/requireAuth';

const userCurrencyRoutes = Router();

// All currency and experience operations require authentication
userCurrencyRoutes.post('/experience/add', requireAuth, addExperienceToUser);
userCurrencyRoutes.get('/currency', requireAuth, getUserCurrencyBalance);
userCurrencyRoutes.post('/currency/daily-card-flip-reward', requireAuth, claimDailyCardFlipReward);
userCurrencyRoutes.get('/experience/:userId', getUserExperiencePoints);

export { userCurrencyRoutes };
