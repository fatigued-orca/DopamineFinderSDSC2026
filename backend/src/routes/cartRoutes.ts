import { Router } from 'express';
import { addCartItem, clearCart, getCart, removeCartItem, updateCartItem } from '../controllers/cartController';
import { resolveCartIdentity } from '../middleware/resolveCartIdentity';
import { validateAddCartItemBody, validateUpdateCartItemBody } from '../middleware/validateCartBody';

const cartRoutes = Router();

cartRoutes.use(resolveCartIdentity);
cartRoutes.get('/', getCart);
cartRoutes.post('/items', validateAddCartItemBody, addCartItem);
cartRoutes.put('/items/:productId', validateUpdateCartItemBody, updateCartItem);
cartRoutes.delete('/items/:productId', removeCartItem);
cartRoutes.delete('/', clearCart);

export { cartRoutes };
