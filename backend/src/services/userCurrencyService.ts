import { UserModel } from '../models/user';
import { HttpError } from '../utils/httpError';
import { recordWeeklyXP } from './leaderboardService';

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

export async function addExperience(userId: string, amount: number): Promise<number> {
  const user = await UserModel.findById(userId).exec();
  
  if (!user) {
    throw new HttpError(404, 'User not found.');
  }
  
  // Experience should never be negative
  if (amount < 0) {
    throw new HttpError(400, 'Experience amount cannot be negative.');
  }
  
  // Update experience
  const newExperience = (user.experience || 0) + amount;
  
  // Update the user document
  const updatedUser = await UserModel.findByIdAndUpdate(
    userId,
    { experience: newExperience },
    { returnDocument: 'after' }
  ).exec();
  
  if (!updatedUser) {
    throw new HttpError(404, 'User not found.');
  }
<<<<<<< HEAD

  // Keep the league cohort's weekly XP in sync with total experience earned.
  await recordWeeklyXP(userId, amount);

=======
>>>>>>> origin/main
  return updatedUser.experience || 0;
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