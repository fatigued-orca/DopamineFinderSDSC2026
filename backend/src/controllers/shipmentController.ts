import type { Request, Response } from 'express';
import {
	createShipmentsForOrder,
	getShipmentById,
	listShipmentsForOrder,
	listShipmentsForUser,
} from '../services/shipmentService';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

export const createShipmentsHandler = asyncHandler(async (request: Request, response: Response) => {
	const shipments = await createShipmentsForOrder(request.body);
	response.status(201).json(shipments);
});

export const getShipmentByIdHandler = asyncHandler(async (request: Request, response: Response) => {
	const { shipmentId } = request.params;

	if (Array.isArray(shipmentId)) {
		throw new HttpError(400, 'Invalid shipment id.');
	}

	const shipment = await getShipmentById(shipmentId);
	response.json(shipment);
});

export const listShipmentsForOrderHandler = asyncHandler(async (request: Request, response: Response) => {
	const { orderId } = request.params;

	if (Array.isArray(orderId)) {
		throw new HttpError(400, 'Invalid order id.');
	}

	const shipments = await listShipmentsForOrder(orderId);
	response.json(shipments);
});

export const listShipmentsForUserHandler = asyncHandler(async (request: Request, response: Response) => {
	const { userId } = request.params;

	if (Array.isArray(userId)) {
		throw new HttpError(400, 'Invalid user id.');
	}

	const shipments = await listShipmentsForUser(userId);
	response.json(shipments);
});