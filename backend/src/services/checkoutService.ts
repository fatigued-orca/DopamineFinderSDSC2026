import type { Address } from '../types/address';
import { getCartForUser, clearCartForUser } from './cartService';
import { createOrder } from './orderService';
import { HttpError } from '../utils/httpError';
import { addCurrency, spendCurrency } from './userCurrencyService';

// Checkout is just: take the real cart, hand it to the same order-creation
// pathway POST /api/orders uses (real Shipments + a real Order), then clear
// the cart. No separate logic duplicated here.
export async function finalizeCheckout(userId: string, shippingAddress: Address) {
    const cart = await getCartForUser(userId);

    if (cart.items.length === 0) {
        throw new HttpError(400, 'Cart is empty.');
    }

    const total = Math.round(cart.subtotal * 100) / 100;
    const currencyBalance = await spendCurrency(userId, total);
    let result;

    try {
        result = await createOrder(
            userId,
            shippingAddress,
            cart.items.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
            })),
        );
    } catch (error) {
        await addCurrency(userId, total);
        throw error;
    }

    await clearCartForUser(userId);

    return { ...result, currencyBalance, amountSpent: total };
}
