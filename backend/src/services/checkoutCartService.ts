import { Types } from 'mongoose';
import { ProductModel } from '../models/productModel';
import type { CheckoutItemRequest, CheckoutItemSummary, CheckoutSummary } from '../types/checkoutTypes';
import { HttpError } from '../utils/httpError';

function roundCurrency(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}

const cartItems: CheckoutItemRequest[] = [];

export function addItemToCart(item: CheckoutItemRequest): CheckoutItemRequest[] {
    if (!Types.ObjectId.isValid(item.productId)) {
        throw new HttpError(400, `Invalid product id: ${item.productId}`);
    }

    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        throw new HttpError(400, `Quantity must be a positive integer for product ${item.productId}`);
    }

    const existingItem = cartItems.find((entry) => entry.productId === item.productId);

    if (existingItem) {
        existingItem.quantity += item.quantity;
    } else {
        cartItems.push({ productId: item.productId, quantity: item.quantity });
    }

    return [...cartItems];
}

export function removeItemFromCart(productId: string): CheckoutItemRequest[] {
    if (!Types.ObjectId.isValid(productId)) {
        throw new HttpError(400, `Invalid product id: ${productId}`);
    }

    const index = cartItems.findIndex((item) => item.productId === productId);

    if (index === -1) {
        throw new HttpError(404, `Cart item not found: ${productId}`);
    }

    cartItems.splice(index, 1);
    return [...cartItems];
}

export function getCartItems(): CheckoutItemRequest[] {
    return [...cartItems];
}

export async function buildCheckoutSummary(items: CheckoutItemRequest[]): Promise<CheckoutSummary> {
    const summaries: CheckoutItemSummary[] = [];

    for (const item of items) {
        if (!Types.ObjectId.isValid(item.productId)) {
            throw new HttpError(400, `Invalid product id: ${item.productId}`);
        }

        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
            throw new HttpError(400, `Quantity must be a positive integer for product ${item.productId}`);
        }

        const product = await ProductModel.findById(item.productId).exec();

        if (!product) {
            throw new HttpError(404, `Product not found: ${item.productId}`);
        }

        const lineTotal = roundCurrency(product.price * item.quantity);

        summaries.push({
            productId: item.productId,
            name: product.name,
            quantity: item.quantity,
            unitPrice: roundCurrency(product.price),
            lineTotal,
        });
    }

    const subtotal = roundCurrency(summaries.reduce((sum, entry) => sum + entry.lineTotal, 0));
    const tax = roundCurrency(subtotal * 0.08);
    const total = roundCurrency(subtotal + tax);

    return {
        items: summaries,
        subtotal,
        tax,
        total,
    };
}
