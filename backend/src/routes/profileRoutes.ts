import { Router } from 'express';
import {
	getProfile,
	getPurchaseHistory,
	updateProfile,
} from '../controllers/profileController';
import { validateProfileBody } from '../middleware/validateProfileBody';

const profileRoutes = Router();

profileRoutes.get('/:userId', getProfile);
profileRoutes.put('/:userId', validateProfileBody, updateProfile);
profileRoutes.get('/purchases/:userId', getPurchaseHistory);

export { profileRoutes };