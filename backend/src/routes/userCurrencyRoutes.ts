import { Router } from 'express';
import {
  getUserCurrencyBalance,
  getUserExperiencePoints,
  getMyLevelProgress
} from '../controllers/userCurrencyController';
import { requireAuth } from '../middleware/requireAuth';

const userCurrencyRoutes = Router();

// All currency and experience operations require authentication
userCurrencyRoutes.get('/currency', requireAuth, getUserCurrencyBalance);
userCurrencyRoutes.get('/experience/:userId', getUserExperiencePoints);
userCurrencyRoutes.get('/level', requireAuth, getMyLevelProgress);

export { userCurrencyRoutes };
