import { Router } from 'express';
import {
	getProfile,
	getPurchaseHistory,
	updateProfile,
} from '../controllers/profileController';

const profileRoutes = Router();

profileRoutes.get('/:userId', getProfile);
profileRoutes.put('/:userId', updateProfile);
profileRoutes.get('/:userId/purchases', getPurchaseHistory);

export { profileRoutes };