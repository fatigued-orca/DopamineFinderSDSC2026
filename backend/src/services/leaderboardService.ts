import { Types } from "mongoose";
import { UserModel, type UserDocument } from "../models/user";
import { LeaderboardCohortModel, type LeaderboardCohortDocument } from "../models/leaderboardCohort";
import { FriendshipModel, type FriendshipDocument } from "../models/friendship";
import type {
  LeagueTier,
  LeaderboardCohortView,
  LeaderboardEntryView,
  LeaderboardZone,
  FriendsLeaderboardView,
} from "../types/leaderboard";
import { getWeekIdentifier } from "../utils/week";
import { HttpError } from "../utils/httpError";

const COHORT_SIZE = 20;
const TIER_ORDER: LeagueTier[] = ["Bronze", "Silver", "Gold", "Diamond"];
const PROMOTION_ZONE_SHARE = 0.2;
const DEMOTION_ZONE_SHARE = 0.2;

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

function nextTierUp(tier: LeagueTier): LeagueTier {
  const index = TIER_ORDER.indexOf(tier);
  return TIER_ORDER[Math.min(index + 1, TIER_ORDER.length - 1)];
}

function nextTierDown(tier: LeagueTier): LeagueTier {
  const index = TIER_ORDER.indexOf(tier);
  return TIER_ORDER[Math.max(index - 1, 0)];
}

// Top ~20% -> promotion zone, bottom ~20% -> demotion zone, everyone else is
// safe. Percentage-based (rather than the fixed 4/12/4 ranks) so a cohort
// that hasn't filled to the full 20 members yet still zones sensibly.
function zoneForRank(rank: number, cohortSize: number): LeaderboardZone {
  const promotionCutoff = Math.max(1, Math.round(cohortSize * PROMOTION_ZONE_SHARE));
  const demotionCutoff = Math.max(1, Math.round(cohortSize * DEMOTION_ZONE_SHARE));

  if (rank <= promotionCutoff) return "promotion";
  if (rank > cohortSize - demotionCutoff) return "demotion";
  return "safe";
}

// Finds a cohort in the given tier/week with fewer than 20 members and adds
// the user to it, or opens a brand-new cohort if every existing one is full.
async function assignUserToCohort(
  userId: Types.ObjectId,
  tier: LeagueTier,
  weekIdentifier: string,
): Promise<LeaderboardCohortDocument> {
  const openCohort = await LeaderboardCohortModel.findOneAndUpdate(
    {
      tier,
      weekIdentifier,
      $expr: { $lt: [{ $size: "$userIds" }, COHORT_SIZE] },
    },
    { $push: { userIds: userId } },
    { new: true },
  ).exec();

  if (openCohort) {
    return openCohort;
  }

  return LeaderboardCohortModel.create({ tier, weekIdentifier, userIds: [userId], processed: false });
}

// Ranks a just-finished cohort's members by weeklyXP and applies
// promotion/demotion to each member's tier, then resets their weeklyXP for
// the new week. Guarded by an atomic processed:false -> true claim so that
// if several members trigger this at once, only one of them does the work.
async function processCohortIfStale(cohort: LeaderboardCohortDocument, currentWeek: string): Promise<void> {
  if (cohort.weekIdentifier === currentWeek || cohort.processed) {
    return;
  }

  const claimed = await LeaderboardCohortModel.findOneAndUpdate(
    { _id: cohort._id, processed: false },
    { processed: true },
  ).exec();
  if (!claimed) {
    return;
  }

  const members = await UserModel.find({ _id: { $in: cohort.userIds } }).exec();
  const ranked = [...members].sort((a, b) => (b.weeklyXP || 0) - (a.weeklyXP || 0));

  await Promise.all(
    ranked.map((member, index) => {
      const rank = index + 1;
      const zone = zoneForRank(rank, ranked.length);
      const nextTier =
        zone === "promotion"
          ? nextTierUp(member.currentTier)
          : zone === "demotion"
            ? nextTierDown(member.currentTier)
            : member.currentTier;

      return UserModel.findByIdAndUpdate(member._id, {
        currentTier: nextTier,
        weeklyXP: 0,
        lastXPReset: new Date(),
        currentCohortId: null,
      }).exec();
    }),
  );
}

// Makes sure `user` is a member of a cohort for the current week, rolling
// last week's cohort forward into promotions/demotions first if needed. This
// is the "first action of a new week" trigger: the first member of a stale
// cohort to earn XP or view the leaderboard processes that whole cohort.
async function ensureCurrentWeekCohort(user: UserDocument): Promise<LeaderboardCohortDocument> {
  const currentWeek = getWeekIdentifier();

  if (user.currentCohortId) {
    const cohort = await LeaderboardCohortModel.findById(user.currentCohortId).exec();
    if (cohort) {
      if (cohort.weekIdentifier === currentWeek) {
        return cohort;
      }
      await processCohortIfStale(cohort, currentWeek);
    }
  }

  // Re-read the user in case processCohortIfStale just changed their tier.
  const refreshedUser = await UserModel.findById(user._id).exec();
  if (!refreshedUser) {
    throw new HttpError(404, "User not found.");
  }

  const newCohort = await assignUserToCohort(refreshedUser._id, refreshedUser.currentTier, currentWeek);
  await UserModel.findByIdAndUpdate(refreshedUser._id, { currentCohortId: newCohort._id }).exec();
  return newCohort;
}

// Called alongside total-experience updates so a user's league standing
// stays in sync with the XP they just earned.
export async function recordWeeklyXP(userId: string, amount: number): Promise<void> {
  const user = await assertUserExists(userId);
  await ensureCurrentWeekCohort(user);
  await UserModel.findByIdAndUpdate(userId, { $inc: { weeklyXP: amount } }).exec();
}

export async function getCohortLeaderboard(userId: string): Promise<LeaderboardCohortView> {
  const user = await assertUserExists(userId);
  const cohort = await ensureCurrentWeekCohort(user);

  const members = await UserModel.find({ _id: { $in: cohort.userIds } }).exec();
  const ranked = [...members].sort((a, b) => (b.weeklyXP || 0) - (a.weeklyXP || 0));

  const entries: LeaderboardEntryView[] = ranked.map((member, index) => {
    const rank = index + 1;
    return {
      userId: member.id,
      name: member.name ?? null,
      weeklyXP: member.weeklyXP || 0,
      rank,
      zone: zoneForRank(rank, ranked.length),
      isCurrentUser: member.id === user.id,
    };
  });

  return {
    tier: cohort.tier,
    weekIdentifier: cohort.weekIdentifier,
    entries,
  };
}

// Permanent, lifetime comparison between the logged-in user and their
// friends, ranked by total (all-time) experience rather than weeklyXP.
export async function getFriendsLeaderboard(userId: string): Promise<FriendsLeaderboardView> {
  const user = await assertUserExists(userId);

  const friendships = await FriendshipModel.find({
    $or: [{ userLow: user._id }, { userHigh: user._id }],
  }).exec();

  const otherIdOf = (friendship: FriendshipDocument) =>
    friendship.userLow.equals(user._id) ? friendship.userHigh : friendship.userLow;

  const friends = await UserModel.find({ _id: { $in: friendships.map(otherIdOf) } }).exec();
  const members = [user, ...friends];
  const ranked = [...members].sort((a, b) => (b.experience || 0) - (a.experience || 0));

  const entries = ranked.map((member, index) => ({
    userId: member.id,
    name: member.name ?? null,
    experience: member.experience || 0,
    rank: index + 1,
    isCurrentUser: member.id === user.id,
  }));

  return { entries };
}
