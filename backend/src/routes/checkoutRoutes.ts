import { Router } from 'express';
import { getCheckoutProducts } from '../controllers/checkoutController';

const checkoutRoutes = Router();

checkoutRoutes.get('/', getCheckoutProducts);

export { checkoutRoutes };
