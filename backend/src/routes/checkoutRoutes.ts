import { Router } from 'express';
import { placeCheckout } from '../controllers/checkoutController';
import { requireAuth } from '../middleware/requireAuth';
import { validateShippingAddressBody } from '../middleware/validateShippingAddressBody';

const checkoutRoutes = Router();

// Placing an order requires a real account (not the guest identity cart
// browsing uses) so the order is always tied to a real userId.
checkoutRoutes.post('/', requireAuth, validateShippingAddressBody, placeCheckout);

export { checkoutRoutes };
