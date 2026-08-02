import { Router } from 'express';
import {
    addOrderShipmentsController,
    createOrderController,
    getOrderController,
    listAllOrdersController,
} from '../controllers/orderController';
import { requireAuth } from '../middleware/requireAuth';
import { validateAddOrderShipmentsBody, validateCreateOrderBody } from '../middleware/validateOrderBody';

const orderRoutes = Router();

// Dev convenience — lists every order in the DB (mirrors GET /api/shipments).
orderRoutes.get('/', listAllOrdersController);
orderRoutes.post('/', requireAuth, validateCreateOrderBody, createOrderController);
orderRoutes.get('/:orderId', getOrderController);
orderRoutes.patch('/:orderId/shipments', requireAuth, validateAddOrderShipmentsBody, addOrderShipmentsController);

export { orderRoutes };
