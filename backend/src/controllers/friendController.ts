import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../middleware/requireAuth";
import { addFriendByCode, getFriendCode, listFriends, removeFriend as removeFriendService } from "../services/friendService";
import { asyncHandler } from "../utils/asyncHandler";
import { HttpError } from "../utils/httpError";

function getSingleParam(value: string | string[] | undefined, label: string): string {
  if (typeof value !== "string") {
    throw new HttpError(400, `Invalid ${label}.`);
  }
  return value;
}

export const getMyFriendCode = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const friendCode = await getFriendCode(userId);
  response.json({ friendCode });
});

export const addFriend = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const result = await addFriendByCode(userId, request.body);
  response.status(result.alreadyFriends ? 200 : 201).json(result.friend);
});

export const getMyFriends = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const friends = await listFriends(userId);
  response.json(friends);
});

export const removeFriend = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const friendId = getSingleParam(request.params.friendId, "friend id");
  const result = await removeFriendService(userId, friendId);
  response.json(result);
});
