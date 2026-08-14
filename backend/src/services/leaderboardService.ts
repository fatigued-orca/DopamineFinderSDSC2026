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

// Baseline cohort size. Real cohorts can end up larger than this — see
// computeCohortTargetSizes — so this is a floor/target, not a hard cap.
const BASE_COHORT_SIZE = 12;

// Strict 5-tier progression. Lowest -> highest. Promotions/demotions are
// clamped to this range (Bronze can't demote further, Emerald can't
// promote further) by nextTierUp/nextTierDown below.
const TIER_ORDER: LeagueTier[] = ["Bronze", "Silver", "Gold", "Platinum", "Emerald"];

const PROMOTION_ZONE_SHARE = 0.25;
const DEMOTION_ZONE_SHARE = 0.25;

// Flat lifetime-XP bonus for finishing a week in the promotion zone. Applied
// directly via $inc (rather than through userCurrencyService.addExperience)
// to avoid a circular import, since addExperience itself calls
// recordWeeklyXP below.
const PROMOTION_XP_BONUS = 200;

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

// Strict 25% / 50% / 25% split, rounded to the nearest integer at each
// cutoff. Percentage-based (rather than fixed ranks) so cohorts of any
// size — 5, 12, 13, 16, whatever the dynamic distribution produces —
// still zone sensibly.
//   - Top 25%    -> promotion
//   - Middle 50% -> safe (tier maintained)
//   - Bottom 25% -> demotion
function zoneForRank(rank: number, cohortSize: number): LeaderboardZone {
  const promotionCutoff = Math.round(cohortSize * PROMOTION_ZONE_SHARE);
  const demotionCutoff = Math.round(cohortSize * DEMOTION_ZONE_SHARE);

  if (rank <= promotionCutoff) return "promotion";
  if (rank > cohortSize - demotionCutoff) return "demotion";
  return "safe";
}

// Computes how many cohorts a tier needs for `totalUsers`, and how large
// each one should be, per the dynamic distribution rule:
//   - Fewer than BASE_COHORT_SIZE users -> exactly 1 cohort (that size).
//   - Otherwise -> floor(totalUsers / BASE_COHORT_SIZE) base cohorts of
//     BASE_COHORT_SIZE, with any remainder spread one-at-a-time (round
//     robin) across those cohorts so nobody ends up in a tiny "ghost"
//     leaderboard.
//   e.g. 39 users -> 3 base cohorts, remainder 3 -> [13, 13, 13].
export function computeCohortTargetSizes(totalUsers: number): number[] {
  if (totalUsers <= 0) return [];
  if (totalUsers < BASE_COHORT_SIZE) return [totalUsers];

  const baseCohortCount = Math.floor(totalUsers / BASE_COHORT_SIZE);
  const remainder = totalUsers % BASE_COHORT_SIZE;
  const sizes = Array<number>(baseCohortCount).fill(BASE_COHORT_SIZE);

  for (let i = 0; i < remainder; i++) {
    sizes[i % baseCohortCount] += 1;
  }

  return sizes;
}

// Places the user into this tier/week's cohorts using the dynamic target
// sizes for however many users now exist in that tier/week (including this
// one). Cohorts are filled in creation order up to their (recomputed)
// target size before a new one is opened, so overflow gets spread across
// existing cohorts instead of spawning small "ghost" cohorts.
async function assignUserToCohort(
  userId: Types.ObjectId,
  tier: LeagueTier,
  weekIdentifier: string,
): Promise<LeaderboardCohortDocument> {
  const existingCohorts = await LeaderboardCohortModel.find({ tier, weekIdentifier })
    .sort({ createdAt: 1 })
    .exec();

  const totalUsers = existingCohorts.reduce((sum, cohort) => sum + cohort.userIds.length, 0) + 1;
  const targetSizes = computeCohortTargetSizes(totalUsers);

  for (let i = 0; i < existingCohorts.length; i++) {
    const target = targetSizes[i] ?? BASE_COHORT_SIZE;
    if (existingCohorts[i].userIds.length >= target) {
      continue;
    }

    const updated = await LeaderboardCohortModel.findOneAndUpdate(
      { _id: existingCohorts[i]._id, $expr: { $lt: [{ $size: "$userIds" }, target] } },
      { $push: { userIds: userId } },
      { new: true },
    ).exec();

    if (updated) {
      return updated;
    }
    // Lost a race to another concurrent assignment for this cohort — fall
    // through and try the next one instead of retrying blindly.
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
        $set: {
          currentTier: nextTier,
          weeklyXP: 0,
          lastXPReset: new Date(),
          currentCohortId: null,
        },
        ...(zone === "promotion" ? { $inc: { experience: PROMOTION_XP_BONUS } } : {}),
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
