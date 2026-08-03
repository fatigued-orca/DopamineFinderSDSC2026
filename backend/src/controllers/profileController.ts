import type { Request, Response } from 'express';
import {
	getProfilePageData,
	getPurchaseHistoryForUser
} from '../services/profileService';
import { asyncHandler } from '../utils/asyncHandler';
// import { HttpError } from '../utils/httpError';
import type { AuthenticatedRequest } from "../middleware/requireAuth";

export const getProfile = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;

	// if (Array.isArray(userId)) {
	// 	throw new HttpError(400, 'Invalid user id.');
	// }

	const profileData = await getProfilePageData(userId);
	response.json(profileData);
});

export const getPurchaseHistory = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;

	// if (Array.isArray(userId)) {
	// 	throw new HttpError(400, 'Invalid user id.');
	// }

	const purchaseHistory = await getPurchaseHistoryForUser(userId);
	response.json(purchaseHistory);
});
