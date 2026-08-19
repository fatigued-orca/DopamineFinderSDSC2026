import type { Response } from "express";
import type { AuthenticatedRequest } from "../middleware/requireAuth";
import { updateAvatarForUser } from "../services/avatarService";
import { asyncHandler } from "../utils/asyncHandler";
import type { AvatarConfig } from "../types/avatar";

export const updateCurrentUserAvatar = asyncHandler(
    async (request, response: Response) => {
        const userId = (request as AuthenticatedRequest).userId;
        const avatar = await updateAvatarForUser(userId, request.body as AvatarConfig);

        response.status(200).json({ avatar });
    }
);