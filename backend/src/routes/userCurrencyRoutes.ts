import { Router } from 'express';
import {
  getUserCurrencyBalance,
  getUserExperiencePoints
} from '../controllers/userCurrencyController';
import { requireAuth } from '../middleware/requireAuth';

const userCurrencyRoutes = Router();

// All currency and experience operations require authentication
userCurrencyRoutes.get('/currency', requireAuth, getUserCurrencyBalance);
userCurrencyRoutes.get('/experience/:userId', getUserExperiencePoints);

export { userCurrencyRoutes };
