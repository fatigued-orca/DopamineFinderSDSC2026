import { Router } from 'express';
import { submitCheckout } from '../controllers/checkoutCartController';

const checkoutCartRoutes = Router();

checkoutCartRoutes.post('/submit', submitCheckout);

export { checkoutCartRoutes };
