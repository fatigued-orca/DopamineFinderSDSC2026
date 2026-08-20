import type { Request, Response } from 'express';
import { createShipmentsForOrder, getShipmentByTrackingNumber, listAllShipments } from '../services/shipmentService';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { HttpError } from '../utils/httpError';
import { parsePagination } from '../utils/pagination';

// Express 5 forwards a rejected promise from an async handler to the error
// middleware on its own, so these don't need the asyncHandler wrapper that
// Express 4-era code required.
export async function createShipmentsHandler(request: Request, response: Response) {
	const shipments = await createShipmentsForOrder(request.body);
	response.status(201).json(shipments);
}

export async function getShipmentByTrackingNumberHandler(request: Request, response: Response) {
	const { trackingNumber } = request.params;

	if (Array.isArray(trackingNumber)) {
		throw new HttpError(400, 'Invalid tracking number.');
	}

	const userId = (request as AuthenticatedRequest).userId;
	const shipment = await getShipmentByTrackingNumber(trackingNumber, userId);
	response.json(shipment);
}

export async function listAllShipmentsHandler(request: Request, response: Response) {
	const pagination = parsePagination(request.query);
	const shipments = await listAllShipments(pagination);
	response.json(shipments);
}