import { Router } from 'express';
import { createOrderController, getOrderController } from '../controllers/orderController';

const orderRoutes = Router();

orderRoutes.post('/', createOrderController);
orderRoutes.get('/:orderId', getOrderController);

export { orderRoutes };
