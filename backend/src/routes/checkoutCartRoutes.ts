import { Router } from 'express';
import { addCartItem, getCart, removeCartItem, submitCheckout } from '../controllers/checkoutCartController';

const checkoutCartRoutes = Router();

checkoutCartRoutes.get('/', getCart);
checkoutCartRoutes.post('/add', addCartItem);
checkoutCartRoutes.delete('/:productId', removeCartItem);
checkoutCartRoutes.post('/submit', submitCheckout);

export { checkoutCartRoutes };
