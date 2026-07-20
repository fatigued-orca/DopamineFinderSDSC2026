import { Router } from 'express';
import {
	getProfile,
	getPurchaseHistory,
	// updateProfile,
	getAllProfilesController
} from '../controllers/profileController';

const profileRoutes = Router();

//dev-only: does not contribute to site
profileRoutes.get("/", getAllProfilesController);

profileRoutes.get('/purchases/:userId', getPurchaseHistory);
profileRoutes.get('/:userId', getProfile);

export { profileRoutes };