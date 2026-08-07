import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { cancelGift, createGift, getGiftById, listReceivedGifts, listSentGifts } from '../services/giftService';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

function getSingleParam(value: string | string[] | undefined, label: string): string {
	if (typeof value !== 'string') {
		throw new HttpError(400, `Invalid ${label}.`);
	}

	return value;
}

export const createGiftHandler = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;
	const result = await createGift(userId, request.body);
	response.status(201).json(result);
});

export const listSentGiftsHandler = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;
	const gifts = await listSentGifts(userId);
	response.json({ gifts });
});

export const listReceivedGiftsHandler = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;
	const gifts = await listReceivedGifts(userId);
	response.json({ gifts });
});

export const getGiftHandler = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;
	const giftId = getSingleParam(request.params.giftId, 'gift id');
	const gift = await getGiftById(userId, giftId);
	response.json(gift);
});

export const cancelGiftHandler = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;
	const giftId = getSingleParam(request.params.giftId, 'gift id');
	const result = await cancelGift(userId, giftId);
	response.json(result);
});
