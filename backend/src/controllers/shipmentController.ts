import type { Request, Response } from 'express';
import {
	createShipmentsForOrder,
	getShipmentById,
	listAllShipments,
	listShipmentsForOrder,
	listShipmentsForUser,
} from '../services/shipmentService';
import { HttpError } from '../utils/httpError';

// Express 5 forwards a rejected promise from an async handler to the error
// middleware on its own, so these don't need the asyncHandler wrapper that
// Express 4-era code required.
export async function createShipmentsHandler(request: Request, response: Response) {
	const shipments = await createShipmentsForOrder(request.body);
	response.status(201).json(shipments);
}

export async function getShipmentByIdHandler(request: Request, response: Response) {
	const { shipmentId } = request.params;

	if (Array.isArray(shipmentId)) {
		throw new HttpError(400, 'Invalid shipment id.');
	}

	const shipment = await getShipmentById(shipmentId);
	response.json(shipment);
}

export async function listShipmentsForOrderHandler(request: Request, response: Response) {
	const { orderId } = request.params;

	if (Array.isArray(orderId)) {
		throw new HttpError(400, 'Invalid order id.');
	}

	const shipments = await listShipmentsForOrder(orderId);
	response.json(shipments);
}

export async function listShipmentsForUserHandler(request: Request, response: Response) {
	const { userId } = request.params;

	if (Array.isArray(userId)) {
		throw new HttpError(400, 'Invalid user id.');
	}

	const shipments = await listShipmentsForUser(userId);
	response.json(shipments);
}

export async function listAllShipmentsHandler(request: Request, response: Response) {
	const shipments = await listAllShipments();
	response.json(shipments);
}