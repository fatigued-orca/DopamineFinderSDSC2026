import { Router } from 'express';
import {
  addCurrencyToUser,
  addExperienceToUser,
  getUserCurrencyBalance,
  getUserExperiencePoints
} from '../controllers/userCurrencyController';
import { requireAuth } from '../middleware/requireAuth';

const userCurrencyRoutes = Router();

// All currency and experience operations require authentication
userCurrencyRoutes.post('/currency/add', requireAuth, addCurrencyToUser);
userCurrencyRoutes.post('/experience/add', requireAuth, addExperienceToUser);
userCurrencyRoutes.get('/currency', requireAuth, getUserCurrencyBalance);
userCurrencyRoutes.get('/experience', requireAuth, getUserExperiencePoints);

export { userCurrencyRoutes };