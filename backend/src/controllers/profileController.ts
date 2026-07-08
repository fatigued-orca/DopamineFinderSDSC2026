import type { Request, Response } from 'express';
import {
	getProfilePageData,
	getPurchaseHistoryForUser,
	updateProfileByUserId,
} from '../services/profileService';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

export const getProfile = asyncHandler(async (request: Request, response: Response) => {
	const { userId } = request.params;

	if (Array.isArray(userId)) {
		throw new HttpError(400, 'Invalid user id.');
	}

	const profileData = await getProfilePageData(userId);
	response.json(profileData);
});

export const updateProfile = asyncHandler(async (request: Request, response: Response) => {
	const { userId } = request.params;

	if (Array.isArray(userId)) {
		throw new HttpError(400, 'Invalid user id.');
	}

	const updatedProfile = await updateProfileByUserId(userId, request.body);
	response.json(updatedProfile);
});

export const getPurchaseHistory = asyncHandler(async (request: Request, response: Response) => {
	const { userId } = request.params;

	if (Array.isArray(userId)) {
		throw new HttpError(400, 'Invalid user id.');
	}

	const purchaseHistory = await getPurchaseHistoryForUser(userId);
	response.json(purchaseHistory);
});
