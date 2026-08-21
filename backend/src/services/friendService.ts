import { Types } from "mongoose";
import { UserModel, type UserDocument } from "../models/user";
import { FriendshipModel, type FriendshipDocument } from "../models/friendship";
import type { AddFriendInput } from "../types/friend";
import { DEFAULT_AVATAR } from "../data/avatarCatalog";
import { HttpError } from "../utils/httpError";
import { getLevelFromExperience } from "../utils/leveling";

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

// Friendship only stores the userLow/userHigh pair — display fields are
// resolved from the real User here rather than snapshotted
function toFriendView(friendship: FriendshipDocument, friend: UserDocument) {
  return {
    id: friend.id,
    name: friend.name ?? null,
    friendedAt: friendship.createdAt,
    avatar: friend.avatar ?? { ...DEFAULT_AVATAR },
    level: getLevelFromExperience(friend.experience || 0),
  };
}

// Sorts a pair of ids into a canonical (low, high) order so a friendship
// between A and B is always stored as exactly one row, regardless of which
// side initiated it.
function canonicalPair(idA: Types.ObjectId, idB: Types.ObjectId): { userLow: Types.ObjectId; userHigh: Types.ObjectId } {
  return idA.toString() < idB.toString() ? { userLow: idA, userHigh: idB } : { userLow: idB, userHigh: idA };
}

async function createFriendship(idA: Types.ObjectId, idB: Types.ObjectId): Promise<FriendshipDocument> {
  const pair = canonicalPair(idA, idB);
  try {
    return await FriendshipModel.create(pair);
  } catch (error) {
    // duplicate-key error, and should resolve to "already friends," not a 500
    if (isDuplicateKeyError(error)) {
      const existing = await FriendshipModel.findOne(pair).exec();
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

  const pair = canonicalPair(user._id, target._id);
  const existing = await FriendshipModel.findOne(pair).exec();
  if (existing) {
    // Already friends, not an error, so a client
    // retrying a lost response doesn't need special-case handling.
    return { friend: toFriendView(existing, target), alreadyFriends: true };
  }

  const friendship = await createFriendship(user._id, target._id);

  return { friend: toFriendView(friendship, target), alreadyFriends: false };
}

export async function removeFriend(userId: string, friendUserId: string) {
  const user = await assertUserExists(userId);

  if (!Types.ObjectId.isValid(friendUserId)) {
    throw new HttpError(400, "Invalid friend id.");
  }

  const pair = canonicalPair(user._id, new Types.ObjectId(friendUserId));
  const deleted = await FriendshipModel.findOneAndDelete(pair).exec();
  if (!deleted) {
    throw new HttpError(404, "Friendship not found.");
  }

  return { removedFriendId: friendUserId };
}

export async function listFriends(userId: string) {
  const user = await assertUserExists(userId);

  const friendships = await FriendshipModel.find({
    $or: [{ userLow: user._id }, { userHigh: user._id }],
  })
    .sort({ createdAt: -1 })
    .exec();

  const otherIdOf = (friendship: FriendshipDocument) =>
    friendship.userLow.equals(user._id) ? friendship.userHigh : friendship.userLow;

  const friends = await UserModel.find({ _id: { $in: friendships.map(otherIdOf) } }).exec();
  const friendsById = new Map(friends.map((friend) => [friend.id, friend]));

  return friendships
    .map((friendship) => {
      const friend = friendsById.get(otherIdOf(friendship).toString());
      return friend ? toFriendView(friendship, friend) : null;
    })
    .filter((view): view is NonNullable<typeof view> => view !== null);
}
