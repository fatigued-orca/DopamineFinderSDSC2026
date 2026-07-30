import type { Address } from '../types/address';
import { getCartForUser, clearCartForUser } from './cartService';
import { createShipmentsForOrder } from './shipmentService';
import { HttpError } from '../utils/httpError';

// No Order/orderId persistence yet — that's a separate future pass. For now,
// checking out means: take the real cart, turn it into real trackable
// shipments, clear the cart, and hand the shipments back.
export async function finalizeCheckout(userId: string, shippingAddress: Address) {
    const cart = await getCartForUser(userId);

    if (cart.items.length === 0) {
        throw new HttpError(400, 'Cart is empty.');
    }

    const shipments = await createShipmentsForOrder({
        shippingAddress,
        items: cart.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
        })),
    });

    await clearCartForUser(userId);

    return shipments;
}
