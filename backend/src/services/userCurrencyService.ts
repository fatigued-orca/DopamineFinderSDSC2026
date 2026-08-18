import { UserModel } from '../models/user';
import { HttpError } from '../utils/httpError';
import type { ClientSession } from 'mongoose';
import { recordWeeklyXP } from './leaderboardService';

// Reaching level n requires 100 + 200 + ... + 100 * (n - 1) total XP.
export function getLevelFromExperience(experience: number): number {
  const safeExperience = Math.max(0, experience);
  return Math.floor((1 + Math.sqrt(1 + 0.08 * safeExperience)) / 2);
}

function cumulativeLevelReward(level: number): number {
  return 50 * level * (level - 1);
}

export function getDopumRewardForExperienceGain(currentExperience: number, newExperience: number): number {
  const currentLevel = getLevelFromExperience(currentExperience);
  const newLevel = getLevelFromExperience(newExperience);
  return cumulativeLevelReward(newLevel) - cumulativeLevelReward(currentLevel);
}

export async function addCurrency(userId: string, amount: number, session?: ClientSession): Promise<number> {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new HttpError(400, 'Currency reward must be a non-negative number.');
  }

  const updatedUser = await UserModel.findByIdAndUpdate(
    userId,
    { $inc: { currencyBalance: amount } },
    { new: true, session }
  ).exec();

  if (!updatedUser) {
    throw new HttpError(404, 'User not found.');
  }

  return updatedUser.currencyBalance || 0;
}

export async function spendCurrency(userId: string, amount: number): Promise<number> {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new HttpError(400, 'Invalid Dopum amount.');
  }

  const roundedAmount = Math.round(amount * 100) / 100;
  const updatedUser = await UserModel.findOneAndUpdate(
    { _id: userId, currencyBalance: { $gte: roundedAmount } },
    { $inc: { currencyBalance: -roundedAmount } },
    { new: true },
  ).exec();

  if (updatedUser) return updatedUser.currencyBalance;

  const userExists = await UserModel.exists({ _id: userId });
  if (!userExists) throw new HttpError(404, 'User not found.');
  throw new HttpError(409, 'Not enough Dopum to complete checkout.');
}

export async function addExperience(userId: string, amount: number): Promise<number> {
  // Experience should never be negative
  if (!Number.isFinite(amount) || amount < 0) {
    throw new HttpError(400, 'Experience amount cannot be negative.');
  }

  // Optimistic retries keep simultaneous XP awards from granting the same
  // level reward twice. No level field is stored; it is derived from XP.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const user = await UserModel.findById(userId).exec();
    if (!user) throw new HttpError(404, 'User not found.');

    const currentExperience = user.experience || 0;
    const newExperience = currentExperience + amount;
    const dopumReward = getDopumRewardForExperienceGain(currentExperience, newExperience);
    const experienceCondition = currentExperience === 0
      ? { $in: [0, null] }
      : currentExperience;
    const updatedUser = await UserModel.findOneAndUpdate(
      { _id: userId, experience: experienceCondition },
      {
        $set: { experience: newExperience },
        ...(dopumReward > 0 ? { $inc: { currencyBalance: dopumReward } } : {}),
      },
      { new: true },
    ).exec();

    if (updatedUser) {
      await recordWeeklyXP(userId, amount);
      return updatedUser.experience;
    }
  }

  throw new HttpError(409, 'Experience changed while applying the level reward. Please try again.');
}

export async function getUserCurrency(userId: string): Promise<number> {
  const user = await UserModel.findById(userId).exec();

  if (!user) {
    throw new HttpError(404, 'User not found.');
  }

  return user.currencyBalance || 0;
}

export async function getUserExperience(userId: string): Promise<number> {
  const user = await UserModel.findById(userId).select('experience').exec();
  if (!user) {
    throw new HttpError(404, 'User not found.');
  }
  return user.experience || 0;
}
