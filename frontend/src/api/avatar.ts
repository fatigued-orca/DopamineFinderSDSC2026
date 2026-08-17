import type { AvatarConfig } from "../types/avatar";
import { notifyAvatarUpdated } from "../lib/avatarEvents";

const AVATAR_API_BASE_URL = import.meta.env.VITE_API_URL + "/api/avatar";

type UpdateAvatarResponse = {
    avatar: AvatarConfig;
};

export async function updateAvatar(avatar: AvatarConfig): Promise<AvatarConfig> {
    const response = await fetch(`${AVATAR_API_BASE_URL}/me`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(avatar)
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(result?.message ?? "Failed to update avatar.",);
    }

    const data = result as UpdateAvatarResponse;
    notifyAvatarUpdated(data.avatar);
    return data.avatar;
}