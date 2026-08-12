import type { AvatarConfig } from "../types/avatar";

const API_BASE_URL = "http://localhost:4000/api/avatar";

type UpdateAvatarResponse = {
    avatar: AvatarConfig;
};

export async function updateAvatar(avatar: AvatarConfig): Promise<AvatarConfig> {
    const response = await fetch(`${API_BASE_URL}/me`, {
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
    return data.avatar;
}