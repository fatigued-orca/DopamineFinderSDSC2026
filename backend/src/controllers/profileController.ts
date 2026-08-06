import type { Request, Response } from 'express';
import { getProfilePageData } from '../services/profileService';
import { asyncHandler } from '../utils/asyncHandler';
// import { HttpError } from '../utils/httpError';
import type { AuthenticatedRequest } from "../middleware/requireAuth";

export const getProfile = asyncHandler(async (request: Request, response: Response) => {
	const userId = (request as AuthenticatedRequest).userId;
	const profileData = await getProfilePageData(userId);
	
	response.json(profileData);
});

