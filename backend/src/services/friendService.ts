import { Types } from "mongoose";
import { UserModel, type UserDocument } from "../models/user";
import { FriendshipModel, type FriendshipDocument } from "../models/friendship";
import type { AddFriendInput } from "../types/friend";
import { HttpError } from "../utils/httpError";

const FRIEND_CODE_CHARS = "0123456789"; 
const FRIEND_CODE_LENGTH = 8;
const MAX_GENERATION_ATTEMPTS = 5;

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 11000;
}

function generateFriendCode(): string {
  let code = "";
  for (let i = 0; i < FRIEND_CODE_LENGTH; i += 1) {
    code += FRIEND_CODE_CHARS[Math.floor(Math.random() * FRIEND_CODE_CHARS.length)];
  }
  return code;
}

async function assertUserExists(userId: string): Promise<UserDocument> {
  if (!Types.ObjectId.isValid(userId)) {
    throw new HttpError(400, "Invalid userId.");
  }

  const user = await UserModel.findById(userId).exec();
  if (!user) {
    throw new HttpError(404, "User not found.");
  }
  return user;
}

// Called exactly once, right after a new User document is created — this is
// the only place a friendCode is ever assigned. No lazy generation on read:
// a user who somehow has no code (e.g. predates this feature) just has none.
export async function createFriendCode(userId: string): Promise<string> {
  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
    const code = generateFriendCode();
    try {
      const updated = await UserModel.findOneAndUpdate(
        { _id: userId },
        { friendCode: code },
        { returnDocument: "after" },
      ).exec();

      if (!updated) {
        throw new HttpError(404, "User not found.");
      }
      return updated.friendCode!;
    } catch (error) {
      if (!isDuplicateKeyError(error)) {
        throw error;
      }
      // The random code we generated collided with a different user's
      // existing code — retry with a fresh one.
    }
  }

  throw new HttpError(500, "Could not generate a unique friend code. Please try again.");
}

export async function getFriendCode(userId: string): Promise<string> {
  const user = await assertUserExists(userId);
  if (!user.friendCode) {
    throw new HttpError(404, "No friend code assigned to this user.");
  }
  return user.friendCode;
}

// Friendship only stores userId/friendId — display fields are resolved from
// the real User here rather than snapshotted here
function toFriendView(friendship: FriendshipDocument, friend: UserDocument) {
  return {
    id: friend.id,
    name: friend.name ?? null,
    friendedAt: friendship.createdAt,
  };
}

async function createFriendshipPointer(userId: Types.ObjectId, friendId: Types.ObjectId): Promise<FriendshipDocument> {
  try {
    return await FriendshipModel.create({ userId, friendId });
  } catch (error) {
    // duplicate-key error, and should resolve to "already friends," not a 500
    if (isDuplicateKeyError(error)) {
      const existing = await FriendshipModel.findOne({ userId, friendId }).exec();
      if (existing) {
        return existing;
      }
    }
    throw error;
  }
}

export async function addFriendByCode(userId: string, input: AddFriendInput) {
  const user = await assertUserExists(userId);

  const normalizedCode = input.friendCode.trim();
  const target = await UserModel.findOne({ friendCode: normalizedCode }).exec();
  if (!target) {
    throw new HttpError(404, "Invalid friend code.");
  }

  if (target.id === user.id) {
    throw new HttpError(400, "You can't friend yourself.");
  }

  const existing = await FriendshipModel.findOne({ userId: user._id, friendId: target._id }).exec();
  if (existing) {
    // Already friends, not an error, so a client
    // retrying a lost response doesn't need special-case handling.
    return { friend: toFriendView(existing, target), alreadyFriends: true };
  }

  // Both directional pointers are written independently rather than in a
  // transaction: each write is self-idempotent via createFriendshipPointer's
  // duplicate-key fallback, which is enough for concurrent/duplicate calls
  // from either side of the pair to converge on the same two documents.
  const forward = await createFriendshipPointer(user._id, target._id);
  await createFriendshipPointer(target._id, user._id);

  return { friend: toFriendView(forward, target), alreadyFriends: false };
}

export async function removeFriend(userId: string, friendUserId: string) {
  const user = await assertUserExists(userId);

  if (!Types.ObjectId.isValid(friendUserId)) {
    throw new HttpError(400, "Invalid friend id.");
  }

  const deleted = await FriendshipModel.findOneAndDelete({ userId: user._id, friendId: friendUserId }).exec();
  if (!deleted) {
    throw new HttpError(404, "Friendship not found.");
  }

  // Best-effort cleanup of the reverse pointer — same non-transactional
  // trade-off as addFriendByCode's two independent writes. If the reverse
  // pointer is already gone (a prior crash/race), there's nothing left to do.
  await FriendshipModel.deleteOne({ userId: friendUserId, friendId: user._id }).exec();

  return { removedFriendId: friendUserId };
}

export async function listFriends(userId: string) {
  await assertUserExists(userId);

  const friendships = await FriendshipModel.find({ userId }).sort({ createdAt: -1 }).exec();
  const friends = await UserModel.find({ _id: { $in: friendships.map((f) => f.friendId) } }).exec();
  const friendsById = new Map(friends.map((friend) => [friend.id, friend]));

  return friendships
    .map((friendship) => {
      const friend = friendsById.get(friendship.friendId.toString());
      return friend ? toFriendView(friendship, friend) : null;
    })
    .filter((view): view is NonNullable<typeof view> => view !== null);
}
