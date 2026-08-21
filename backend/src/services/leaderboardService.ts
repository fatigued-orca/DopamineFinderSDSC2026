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
import { DEFAULT_AVATAR } from "../data/avatarCatalog";
import { HttpError } from "../utils/httpError";
import { getLevelFromExperience } from "../utils/leveling";

// Baseline cohort size. Real cohorts can end up larger than this — see
// computeCohortTargetSizes — so this is a floor/target, not a hard cap.
const BASE_COHORT_SIZE = 12;

// Strict 5-tier progression. Lowest -> highest. Promotions/demotions are
// clamped to this range (Bronze can't demote further, Emerald can't
// promote further) by nextTierUp/nextTierDown below.
const TIER_ORDER: LeagueTier[] = ["Bronze", "Silver", "Gold", "Platinum", "Emerald"];

const PROMOTION_ZONE_SHARE = 0.25;
const DEMOTION_ZONE_SHARE = 0.25;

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

// Places the user into an existing cohort for `tier` or creates a new one
// using the dynamic target sizes. Cohorts are filled in creation order up
// to their recomputed target size.
async function assignUserToCohort(userId: Types.ObjectId, tier: LeagueTier): Promise<LeaderboardCohortDocument> {
  const existingCohorts = await LeaderboardCohortModel.find({ tier }).sort({ createdAt: 1 }).exec();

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
  }

  return LeaderboardCohortModel.create({ tier, userIds: [userId], expireDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
}

// Given a cohort, compute the new tier for each member according to their
// rank within the cohort. This function does not write to the DB; it only
// returns pairings of userId -> newTier.
async function computeNewTiersForCohort(cohort: LeaderboardCohortDocument) {
  const members = await UserModel.find({ _id: { $in: cohort.userIds } }).exec();
  const ranked = [...members].sort((a, b) => (b.weeklyXP || 0) - (a.weeklyXP || 0));

  return ranked.map((member, index) => {
    const rank = index + 1;
    const zone = zoneForRank(rank, ranked.length);
    const nextTier =
      zone === "promotion"
        ? nextTierUp(member.currentTier)
        : zone === "demotion"
        ? nextTierDown(member.currentTier)
        : member.currentTier;

    return { userId: member._id.toString(), nextTier, weeklyXP: member.weeklyXP || 0 };
  });
}

async function assignUsersWithoutCohort(): Promise<number> {
  const usersWithoutCohort = await UserModel.find({ currentCohortId: null }).sort({ createdAt: 1 }).exec();

  let assignedUsers = 0;

  for (const user of usersWithoutCohort) {
    const latestUser = await UserModel.findById(user._id).exec();
    if (!latestUser || latestUser.currentCohortId) {
      continue;
    }

    const cohort = await assignUserToCohort(latestUser._id, latestUser.currentTier);
    const updated = await UserModel.findOneAndUpdate(
      { _id: latestUser._id, currentCohortId: null },
      { currentCohortId: cohort._id },
      { new: true },
    ).exec();

    if (updated) {
      assignedUsers += 1;
      continue;
    }

    await LeaderboardCohortModel.findByIdAndUpdate(cohort._id, {
      $pull: { userIds: latestUser._id },
    }).exec();
  }

  return assignedUsers;
}

export interface WeeklyRefreshResult {
  processedCohorts: number;
  assignedUsers: number;
}

export async function refreshWeeklyLeaderboard(): Promise<WeeklyRefreshResult> {
  // 1) Compute new tier for every user by processing all cohorts deterministically
  const allCohorts = await LeaderboardCohortModel.find({}).exec();

  const userNewTierMap = new Map<string, { nextTier: LeagueTier; weeklyXP: number }>();

  for (const cohort of allCohorts) {
    const changes = await computeNewTiersForCohort(cohort);
    for (const c of changes) {
      userNewTierMap.set(c.userId, { nextTier: c.nextTier, weeklyXP: c.weeklyXP });
    }
  }

  // 2) Tally how many users will be in each tier
  const countsByTier = new Map<LeagueTier, number>();
  for (const tier of TIER_ORDER) countsByTier.set(tier, 0);
  for (const { nextTier } of userNewTierMap.values()) {
    countsByTier.set(nextTier, (countsByTier.get(nextTier) ?? 0) + 1);
  }

  // 3) Compute cohort target sizes for each tier and create empty cohorts
  const newCohortDocs: { tier: LeagueTier; cohortIds: string[] }[] = [];
  const tierToTargetSizes = new Map<LeagueTier, number[]>();

  for (const tier of TIER_ORDER) {
    const total = countsByTier.get(tier) ?? 0;
    const sizes = computeCohortTargetSizes(total);
    tierToTargetSizes.set(tier, sizes);
  }

  // 4) Group users by target tier and sort them by weeklyXP descending so
  // higher performers are grouped earlier.
  const usersByTier = new Map<LeagueTier, { userId: string; weeklyXP: number }[]>();
  for (const tier of TIER_ORDER) usersByTier.set(tier, []);
  for (const [userId, info] of userNewTierMap.entries()) {
    usersByTier.get(info.nextTier)!.push({ userId, weeklyXP: info.weeklyXP });
  }
  for (const tier of TIER_ORDER) {
    usersByTier.get(tier)!.sort((a, b) => b.weeklyXP - a.weeklyXP);
  }

  // 5) Create new cohorts per tier and assign user ids into them according
  // to the computed sizes.
  const createdCohortIdsByTier = new Map<LeagueTier, Types.ObjectId[]>();

  for (const tier of TIER_ORDER) {
    const sizes = tierToTargetSizes.get(tier) ?? [];
    const users = usersByTier.get(tier) ?? [];
    const cohortIds: Types.ObjectId[] = [];
    let offset = 0;
    for (const size of sizes) {
      const slice = users.slice(offset, offset + size).map(u => new Types.ObjectId(u.userId));
      offset += size;
      if (slice.length === 0) continue;
      const created = await LeaderboardCohortModel.create({ tier, userIds: slice, expireDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
      cohortIds.push(created._id);
    }
    createdCohortIdsByTier.set(tier, cohortIds);
  }

  // 6) Update users to their new tier and new cohort assignments.
  const now = new Date();
  const bulkOps: any[] = [];
  for (const tier of TIER_ORDER) {
    const cohortIds = createdCohortIdsByTier.get(tier) ?? [];
    if (cohortIds.length === 0) continue;

    const sizes = tierToTargetSizes.get(tier) ?? [];
    const userList = usersByTier.get(tier) ?? [];
    let offset = 0;
    for (let i = 0; i < cohortIds.length; i++) {
      const size = sizes[i] ?? BASE_COHORT_SIZE;
      const slice = userList.slice(offset, offset + size);
      offset += size;
      for (const u of slice) {
        bulkOps.push({
          updateOne: {
            filter: { _id: new Types.ObjectId(u.userId) },
            update: { currentTier: tier, weeklyXP: 0, lastXPReset: now, currentCohortId: cohortIds[i] },
          },
        });
      }
    }
  }

  if (bulkOps.length > 0) {
    // Perform in bulk for efficiency
    await UserModel.bulkWrite(bulkOps);
  }

  // 7) Remove old cohorts
  const oldCohortIds = allCohorts.map(c => c._id);
  if (oldCohortIds.length > 0) {
    await LeaderboardCohortModel.deleteMany({ _id: { $in: oldCohortIds } }).exec();
  }

  // 8) Assign any users who lack cohorts (e.g., new users)
  const assignedUsers = await assignUsersWithoutCohort();

  return {
    processedCohorts: allCohorts.length,
    assignedUsers,
  };
}

// Makes sure `user` is a member of a cohort for the current week. Weekly
// promotions/demotions are expected to be handled by the scheduled refresh
// job, but this path keeps a fallback for any stale cohort that slipped past
// scheduling (for example, if a cron run was delayed).
async function ensureUserCohort(user: UserDocument): Promise<LeaderboardCohortDocument> {
  if (user.currentCohortId) {
    const cohort = await LeaderboardCohortModel.findById(user.currentCohortId).exec();
    if (cohort) {
      return cohort;
    }
  }

  // Re-read the user in case a concurrent operation changed them.
  const refreshedUser = await UserModel.findById(user._id).exec();
  if (!refreshedUser) {
    throw new HttpError(404, "User not found.");
  }

  const newCohort = await assignUserToCohort(refreshedUser._id, refreshedUser.currentTier);
  await UserModel.findByIdAndUpdate(refreshedUser._id, { currentCohortId: newCohort._id }).exec();
  return newCohort;
}

// Called alongside total-experience updates so a user's league standing
// stays in sync with the XP they just earned.
export async function recordWeeklyXP(userId: string, amount: number): Promise<void> {
  const user = await assertUserExists(userId);
  await ensureUserCohort(user);
  await UserModel.findByIdAndUpdate(userId, { $inc: { weeklyXP: amount } }).exec();
}

export async function getCohortLeaderboard(userId: string): Promise<LeaderboardCohortView> {
  const user = await assertUserExists(userId);
  const cohort = await ensureUserCohort(user);

  const members = await UserModel.find({ _id: { $in: cohort.userIds } }).exec();
  const ranked = [...members].sort((a, b) => (b.weeklyXP || 0) - (a.weeklyXP || 0));

  const entries: LeaderboardEntryView[] = ranked.map((member, index) => {
    const rank = index + 1;
    return {
      userId: member.id,
      name: member.name ?? null,
      avatar: member.avatar ?? { ...DEFAULT_AVATAR },
      weeklyXP: member.weeklyXP || 0,
      level: getLevelFromExperience(member.experience || 0),
      rank,
      zone: zoneForRank(rank, ranked.length),
      isCurrentUser: member.id === user.id,
    };
  });

  return {
    tier: cohort.tier,
    expireDate: cohort.expireDate ?? new Date(cohort.createdAt.getTime() + 7 * 24 * 60 * 60 * 1000),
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
    avatar: member.avatar ?? { ...DEFAULT_AVATAR },
    experience: member.experience || 0,
    level: getLevelFromExperience(member.experience || 0),
    rank: index + 1,
    isCurrentUser: member.id === user.id,
  }));

  return { entries };
}
