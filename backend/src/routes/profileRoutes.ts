import { Router } from 'express';
import { getProfile } from '../controllers/profileController';
import { requireAuth } from "../middleware/requireAuth";

const profileRoutes = Router();

profileRoutes.get('/', requireAuth, getProfile);

export { profileRoutes };