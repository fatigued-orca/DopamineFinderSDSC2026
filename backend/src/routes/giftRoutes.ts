import { Router } from 'express';
import {
	cancelGiftHandler,
	createGiftHandler,
	getGiftHandler,
	listReceivedGiftsHandler,
	listSentGiftsHandler,
} from '../controllers/giftController';
import { requireAuth } from '../middleware/requireAuth';
import { validateCreateGiftBody } from '../middleware/validateCreateGiftBody';

const giftRoutes = Router();

giftRoutes.use(requireAuth);
giftRoutes.post('/', validateCreateGiftBody, createGiftHandler);
giftRoutes.get('/sent', listSentGiftsHandler);
giftRoutes.get('/received', listReceivedGiftsHandler);
giftRoutes.get('/:giftId', getGiftHandler);
giftRoutes.delete('/:giftId', cancelGiftHandler);

export { giftRoutes };
