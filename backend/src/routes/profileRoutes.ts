import { Router } from 'express';
import {
	getProfile,
	getPurchaseHistory,
	updateProfile,
	getAllProfilesController
} from '../controllers/profileController';
import { validateProfileBody } from '../middleware/validateProfileBody';

const profileRoutes = Router();

//dev-only: does not contribute to site
profileRoutes.get("/", getAllProfilesController);

profileRoutes.get('/:userId', getProfile);
profileRoutes.put('/:userId', validateProfileBody, updateProfile);
profileRoutes.get('/purchases/:userId', getPurchaseHistory);

export { profileRoutes };