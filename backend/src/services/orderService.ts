import { OrderModel } from '../models/orderModel';
import type { Order } from '../types/orderTypes';

function pad(num: number, size = 2) {
    return num.toString().padStart(size, '0');
}

export function generateOrderId(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = pad(now.getMonth() + 1);
    const d = pad(now.getDate());
    const time = now.getTime().toString(36).toUpperCase();
    const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `ORD-${y}${m}${d}-${time}-${rand}`;
}

export async function createOrder(order: Omit<Order, 'orderId' | 'createdAt' | 'updatedAt'>) {
    const orderId = generateOrderId();
    const toSave = { ...order, orderId } as any;

    const created = await OrderModel.create(toSave);
    return created;
}

export async function getOrderByOrderId(orderId: string) {
    const order = await OrderModel.findOne({ orderId }).exec();
    return order;
}
