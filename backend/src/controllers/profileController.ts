import type { Request, Response, NextFunction } from 'express';
import {
	getProfilePageData,
	getPurchaseHistoryForUser,
	getAllProfileUsers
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

export async function getAllProfilesController(
	_request: Request,
	response: Response,
	next: NextFunction,
) {
	try {
		const users = await getAllProfileUsers();
		response.status(200).json(users);
	} catch (error) {
		next(error);
	}
}
