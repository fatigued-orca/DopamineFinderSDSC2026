import { Router } from 'express';
import { addCartItem, clearCart, getCart, removeCartItem, updateCartItem } from '../controllers/cartController';
import { validateAddCartItemBody, validateUpdateCartItemBody } from '../middleware/validateCartBody';

const cartRoutes = Router();

cartRoutes.get('/:userId', getCart);
cartRoutes.post('/:userId/items', validateAddCartItemBody, addCartItem);
cartRoutes.put('/:userId/items/:productId', validateUpdateCartItemBody, updateCartItem);
cartRoutes.delete('/:userId/items/:productId', removeCartItem);
cartRoutes.delete('/:userId', clearCart);

export { cartRoutes };
