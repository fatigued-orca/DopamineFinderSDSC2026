import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { addShipmentsToOrder, createOrder, getAllOrders, getOrderByOrderId } from '../services/orderService';
import { HttpError } from '../utils/httpError';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import type { OrderShipmentsInput } from '../types/orderTypes';

export const createOrderController = asyncHandler(async (request: Request, response: Response) => {
    const userId = (request as AuthenticatedRequest).userId;
    const { shippingAddress, items } = request.body as OrderShipmentsInput;

    const result = await createOrder(userId, shippingAddress, items);
    response.status(201).json(result);
});

export const addOrderShipmentsController = asyncHandler(async (request: Request, response: Response) => {
    const userId = (request as AuthenticatedRequest).userId;
    const { orderId } = request.params;

    if (Array.isArray(orderId) || !orderId || orderId.trim().length === 0) {
        throw new HttpError(400, 'Invalid order id.');
    }

    const { shippingAddress, items } = request.body as OrderShipmentsInput;

    const result = await addShipmentsToOrder(orderId, userId, shippingAddress, items);
    response.status(201).json(result);
});

export const getOrderController = asyncHandler(async (request: Request, response: Response) => {
    const userId = (request as AuthenticatedRequest).userId;
    const { orderId } = request.params;

    if (Array.isArray(orderId) || !orderId || orderId.trim().length === 0) {
        throw new HttpError(400, 'Invalid order id.');
    }

    const result = await getOrderByOrderId(orderId, userId);

    if (!result) {
        throw new HttpError(404, 'Order not found.');
    }

    response.json(result);
});

// Dev convenience — lists every order in the DB, for spot-checking seeded
// data without knowing an orderId up front.
export const listAllOrdersController = asyncHandler(async (_request: Request, response: Response) => {
    const orders = await getAllOrders();
    response.json(orders);
});
