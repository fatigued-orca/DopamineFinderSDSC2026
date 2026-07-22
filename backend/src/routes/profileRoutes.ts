import { Router } from 'express';
import {
	getProfile,
	getPurchaseHistory,
	getAllProfilesController
} from '../controllers/profileController';
import { requireAuth } from "../middleware/requireAuth";

const profileRoutes = Router();

//dev-only: does not contribute to site
profileRoutes.get("/all", getAllProfilesController);

profileRoutes.get('/purchases', requireAuth, getPurchaseHistory);
profileRoutes.get('/', requireAuth, getProfile);

export { profileRoutes };