import { Router } from 'express';
import {
  getUserCurrencyBalance,
  getUserExperiencePoints,
} from '../controllers/userCurrencyController';
import { requireAuth } from '../middleware/requireAuth';

const userCurrencyRoutes = Router();

// Balance mutations are intentionally service-only. Clients may read their
// balance, but only verified backend workflows can grant or spend Dopums.
userCurrencyRoutes.get('/currency', requireAuth, getUserCurrencyBalance);
userCurrencyRoutes.get('/experience/:userId', getUserExperiencePoints);

export { userCurrencyRoutes };
