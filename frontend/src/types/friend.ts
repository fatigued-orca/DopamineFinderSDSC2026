import type { AvatarConfig } from "./avatar";

export interface FriendView {
  id: string;
  name: string | null;
  friendedAt: string;
  avatar: AvatarConfig;
}

export interface FriendCodeView {
  friendCode: string;
}
