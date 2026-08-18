import { Router } from 'express';
import {
    getOrderController,
} from '../controllers/orderController';
import { requireAuth } from '../middleware/requireAuth';

const orderRoutes = Router();

// Checkout is the only client-facing order creation path so Dopum payment
// cannot be bypassed. Existing orders are visible only to their owner.
orderRoutes.get('/:orderId', requireAuth, getOrderController);

export { orderRoutes };
