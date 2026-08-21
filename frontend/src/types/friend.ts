import type { AvatarConfig } from "./avatar";

export interface FriendView {
  id: string;
  name: string | null;
  friendedAt: string;
  avatar: AvatarConfig;
  level: number;
}

export interface FriendCodeView {
  friendCode: string;
}
