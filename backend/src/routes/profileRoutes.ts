import { Router } from 'express';
import {
	getProfile,
	getPurchaseHistory,
} from '../controllers/profileController';
import { requireAuth } from "../middleware/requireAuth";

const profileRoutes = Router();

profileRoutes.get('/purchases', requireAuth, getPurchaseHistory);
profileRoutes.get('/', requireAuth, getProfile);

export { profileRoutes };