import { UserModel } from "../models/user";
import type { AvatarConfig } from "../types/avatar";
import {
    VALID_BOTTOM_IDS,
    VALID_FACE_IDS,
    VALID_HAIR_IDS,
    VALID_ITEM_IDS,
    VALID_SKIN_IDS,
    VALID_TOP_IDS
} from "../data/avatarCatalog";
import { HttpError } from "../utils/httpError";

function includesId(allowedIds: readonly string[], value: string): boolean {
    return allowedIds.includes(value);
}

function validateAvatar(avatar: AvatarConfig): void {
    if (!avatar || typeof avatar !== "object") {
        throw new HttpError(400, "Invalid avatar configuration.");
    }

    if (typeof avatar.skinId !== "string" || !includesId(VALID_SKIN_IDS, avatar.skinId)) {
        throw new HttpError(400, "Invalid avatar skin.");
    }

    if (avatar.hairId !== null && !VALID_HAIR_IDS.includes(avatar.hairId as (typeof VALID_HAIR_IDS)[number])) {
    throw new HttpError(400, "Invalid hair.");
    }

    if (typeof avatar.faceId !== "string" || !includesId(VALID_FACE_IDS, avatar.faceId)) {
        throw new HttpError(400, "Invalid avatar face.");
    }

    if (typeof avatar.bottomId !== "string" || !includesId(VALID_BOTTOM_IDS, avatar.bottomId)) {
        throw new HttpError(400, "Invalid avatar bottom.");
    }

    if (typeof avatar.topId !== "string" || !includesId(VALID_TOP_IDS, avatar.topId)) {
        throw new HttpError(400, "Invalid avatar top.");
    }

    if (avatar.itemId !== null && (typeof avatar.itemId !== "string" || !includesId(VALID_ITEM_IDS, avatar.itemId))) {
        throw new HttpError(400, "Invalid avatar item.");
    }
}

export async function updateAvatarForUser(userId: string, avatar: AvatarConfig): Promise<AvatarConfig> {
    validateAvatar(avatar);
    const user = await UserModel.findByIdAndUpdate(userId,
        { $set: {avatar} },
        { returnDocument: "after", runValidators: true }
    ).exec();

    if (!user) {
        throw new HttpError(404, "User not found.");
    }

    return user.avatar;
}