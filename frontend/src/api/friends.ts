import { request } from "./client";
import type { FriendCodeView, FriendView } from "../types/friend";

export function getFriendCode(): Promise<FriendCodeView> {
  return request<FriendCodeView>("/api/friends/code");
}

export function listFriends(): Promise<FriendView[]> {
  return request<FriendView[]>("/api/friends");
}

export function addFriend(friendCode: string): Promise<FriendView> {
  return request<FriendView>("/api/friends", {
    method: "POST",
    body: JSON.stringify({ friendCode }),
  });
}
