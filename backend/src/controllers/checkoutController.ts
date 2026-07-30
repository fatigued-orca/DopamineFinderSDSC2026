import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { finalizeCheckout } from '../services/checkoutService';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import type { Address } from '../types/address';

export const placeCheckout = asyncHandler(async (request: Request, response: Response) => {
    const userId = (request as AuthenticatedRequest).userId;
    const { shippingAddress } = request.body as { shippingAddress: Address };

    const shipments = await finalizeCheckout(userId, shippingAddress);
    response.status(201).json(shipments);
});
