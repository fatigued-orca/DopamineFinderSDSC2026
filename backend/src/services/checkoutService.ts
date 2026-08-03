import type { Address } from '../types/address';
import { getCartForUser, clearCartForUser } from './cartService';
import { createOrder } from './orderService';
import { HttpError } from '../utils/httpError';

// Checkout is just: take the real cart, hand it to the same order-creation
// pathway POST /api/orders uses (real Shipments + a real Order), then clear
// the cart. No separate logic duplicated here.
export async function finalizeCheckout(userId: string, shippingAddress: Address) {
    const cart = await getCartForUser(userId);

    if (cart.items.length === 0) {
        throw new HttpError(400, 'Cart is empty.');
    }

    const result = await createOrder(
        userId,
        shippingAddress,
        cart.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
        })),
    );

    await clearCartForUser(userId);

    return result;
}
