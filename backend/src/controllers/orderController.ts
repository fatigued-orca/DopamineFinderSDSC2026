import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { createOrder, getOrderByOrderId } from '../services/orderService';
import { HttpError } from '../utils/httpError';
import type { Order } from '../types/orderTypes';

export const createOrderController = asyncHandler(async (request: Request, response: Response) => {
    const body = request.body as Partial<Order>;

    if (!body.shipments || !Array.isArray(body.shipments) || body.shipments.length === 0) {
        throw new HttpError(400, 'Order must contain at least one shipment.');
    }

    const created = await createOrder({
        userId: body.userId,
        shipments: body.shipments as any,
        subtotal: Number(body.subtotal ?? 0),
        tax: Number(body.tax ?? 0),
        total: Number(body.total ?? 0),
        status: body.status ?? 'created',
    });

    response.status(201).json(created);
});

export const getOrderController = asyncHandler(async (request: Request, response: Response) => {
    const { orderId } = request.params;

    if (Array.isArray(orderId) || !orderId || orderId.trim().length === 0) {
        throw new HttpError(400, 'Invalid order id.');
    }

    const order = await getOrderByOrderId(orderId);

    if (!order) {
        throw new HttpError(404, 'Order not found.');
    }

    response.json(order);
});
