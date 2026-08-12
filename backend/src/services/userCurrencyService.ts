import { UserModel } from '../models/user';
import { HttpError } from '../utils/httpError';
import ScavengerHuntModel from '../models/scavengerHunt';

const DEFAULT_DAILY_CARD_FLIP_REWARD = 500;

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

export async function addCurrency(userId: string, amount: number): Promise<number> {
  const user = await UserModel.findById(userId).exec();
  
  if (!user) {
    throw new HttpError(404, 'User not found.');
  }
  
  // Update currency balance
  const newBalance = (user.currencyBalance || 0) + amount;
  
  // Update the user document
  const updatedUser = await UserModel.findByIdAndUpdate(
    userId,
    { currencyBalance: newBalance },
    { new: true }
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

export async function claimDailyCardFlipReward(userId: string, roundExpiresAt: string) {
  const requestedRound = new Date(roundExpiresAt);
  if (Number.isNaN(requestedRound.getTime())) {
    throw new HttpError(400, 'Invalid Daily Card Flip round.');
  }

  const challenge = await ScavengerHuntModel.findOne({}).sort({ date: -1 }).exec();
  if (!challenge || challenge.expiresAt.getTime() !== requestedRound.getTime()) {
    throw new HttpError(409, 'This Daily Card Flip round is no longer active.');
  }

  const configuredReward = Number(process.env.DAILY_CARD_FLIP_DOPUM_REWARD);
  const rewardAmount = Number.isFinite(configuredReward) && configuredReward >= 0
    ? Math.round(configuredReward * 100) / 100
    : DEFAULT_DAILY_CARD_FLIP_REWARD;
  const roundKey = challenge.expiresAt.toISOString();

  const updatedUser = await UserModel.findOneAndUpdate(
    { _id: userId, dailyCardFlipRewardRound: { $ne: roundKey } },
    {
      $inc: { currencyBalance: rewardAmount },
      $set: { dailyCardFlipRewardRound: roundKey },
    },
    { new: true },
  ).exec();

  if (updatedUser) {
    return { awarded: true, rewardAmount, currencyBalance: updatedUser.currencyBalance };
  }

  const existingUser = await UserModel.findById(userId).exec();
  if (!existingUser) throw new HttpError(404, 'User not found.');
  return { awarded: false, rewardAmount: 0, currencyBalance: existingUser.currencyBalance };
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

    if (updatedUser) return updatedUser.experience;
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
  const user = await UserModel.findById(userId).exec();
  
  if (!user) {
    throw new HttpError(404, 'User not found.');
  }
  
  return user.experience || 0;
}
