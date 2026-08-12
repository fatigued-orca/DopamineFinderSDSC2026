import { Router } from 'express';
import { getStatus, play } from '../controllers/cardFlipGameController';
import { requireAuth } from '../middleware/requireAuth';

const cardFlipGameRoutes = Router();
cardFlipGameRoutes.use(requireAuth);
cardFlipGameRoutes.get('/status', getStatus);
cardFlipGameRoutes.post('/play', play);

export { cardFlipGameRoutes };
