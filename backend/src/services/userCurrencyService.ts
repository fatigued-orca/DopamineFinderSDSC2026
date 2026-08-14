import { UserModel } from '../models/user';
import { HttpError } from '../utils/httpError';
import { getLevelProgress } from '../utils/leveling';
import type { LevelProgress, XpSource } from '../types/leveling';
import { recordWeeklyXP } from './leaderboardService';

export async function addCurrency(userId: string, amount: number): Promise<number> {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new HttpError(400, 'Currency reward must be a non-negative number.');
  }

  const updatedUser = await UserModel.findByIdAndUpdate(
    userId,
    { $inc: { currencyBalance: amount } },
    { new: true }
  ).exec();

  if (!updatedUser) {
    throw new HttpError(404, 'User not found.');
  }

  return updatedUser.currencyBalance || 0;
}

export async function getUserCurrency(userId: string): Promise<number> {
  const user = await UserModel.findById(userId).exec();

  if (!user) {
    throw new HttpError(404, 'User not found.');
  }

  return user.currencyBalance || 0;
}

export interface ExperienceAwardResult {
  levelProgress: LevelProgress;
  previousLevel: number;
  leveledUp: boolean;
  levelsGained: number;
}

// Single writer of `experience`. Every feature that grants XP - games,
// product purchases, gift bonuses, package-received bonuses, leaderboard
// placement, etc. - should award it through here rather than touching
// `experience` directly, so level-up detection and weekly-league sync
// (recordWeeklyXP) stay correct no matter which feature triggered the award.
export async function addExperience(
  userId: string,
  amount: number,
  source: XpSource = 'manual',
): Promise<ExperienceAwardResult> {
  void source; // not persisted yet; kept as a documented hook for future award logging/analytics.

  if (!Number.isFinite(amount) || amount < 0) {
    throw new HttpError(400, 'Experience amount cannot be negative.');
  }

  const beforeUser = await UserModel.findById(userId).select('experience').exec();
  if (!beforeUser) {
    throw new HttpError(404, 'User not found.');
  }
  const previousLevel = getLevelProgress(beforeUser.experience || 0).level;

  const updatedUser = await UserModel.findByIdAndUpdate(
    userId,
    { $inc: { experience: amount } },
    { new: true },
  ).exec();
  if (!updatedUser) {
    throw new HttpError(404, 'User not found.');
  }

  if (amount > 0) {
    // Keeps the league cohort's weekly XP in sync with total XP earned.
    await recordWeeklyXP(userId, amount);
  }

  const levelProgress = getLevelProgress(updatedUser.experience || 0);

  return {
    levelProgress,
    previousLevel,
    leveledUp: levelProgress.level > previousLevel,
    levelsGained: levelProgress.level - previousLevel,
  };
}

export async function getUserExperience(userId: string): Promise<number> {
  const user = await UserModel.findById(userId).select('experience').exec();
  if (!user) {
    throw new HttpError(404, 'User not found.');
  }
  return user.experience || 0;
}

export async function getUserLevelProgress(userId: string): Promise<LevelProgress> {
  const experience = await getUserExperience(userId);
  return getLevelProgress(experience);
}
