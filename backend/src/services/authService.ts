import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { UserModel } from '../models/user';
import type { RegisterUserInput, LoginUserInput, LoginRewardResponse, UserResponse } from '../types/user';
import { sendPasswordResetEmail } from './emailService';
import { createFriendCode } from './friendService';
import { DEFAULT_AVATAR } from "../data/avatarCatalog";
import type { AvatarConfig } from "../types/avatar";
import { HttpError } from '../utils/httpError';
import { getLevelFromExperience } from './userCurrencyService';

const RESET_TOKEN_MINUTES = 30;
const DEFAULT_DOPUM_INITIAL_GRANT = 1000;
const DEFAULT_DAILY_LEVEL_BASE = 25;
const DEFAULT_LOGIN_STREAK_BONUS = 5;

function getInitialDopumGrant(): number {
  const configuredGrant = Number(process.env.DOPUM_INITIAL_GRANT);
  return Number.isFinite(configuredGrant) && configuredGrant >= 0
    ? Math.round(configuredGrant * 100) / 100
    : DEFAULT_DOPUM_INITIAL_GRANT;
}

function toUserResponse(user: {
  id: string;
  email: string;
  name?: string;
  orders: { toString(): string }[];
  currencyBalance: number;
  hasReceivedDopumGrant: boolean;
  experience: number;
  avatar?: AvatarConfig;
  loginStreak: number;
  lastLoginRewardDate?: string;
  createdAt: Date;
  updatedAt: Date;
}): UserResponse {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    orders: user.orders.map((orderId) => orderId.toString()),
    currencyBalance: user.currencyBalance,
    hasReceivedDopumGrant: user.hasReceivedDopumGrant,
    experience: user.experience,
    level: getLevelFromExperience(user.experience),
    avatar: user.avatar ?? { ...DEFAULT_AVATAR },
    loginStreak: user.loginStreak,
    lastLoginRewardDate: user.lastLoginRewardDate,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function utcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function configuredNonNegativeAmount(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value >= 0 ? Math.round(value * 100) / 100 : fallback;
}

export function calculateDailyLoginReward(experience: number, streak: number): number {
  const levelBase = configuredNonNegativeAmount('DOPUM_DAILY_LEVEL_BASE', DEFAULT_DAILY_LEVEL_BASE);
  const streakBonus = configuredNonNegativeAmount('DOPUM_LOGIN_STREAK_BONUS', DEFAULT_LOGIN_STREAK_BONUS);
  return Math.round((levelBase * getLevelFromExperience(experience) + streakBonus * Math.max(0, streak - 1)) * 100) / 100;
}

async function applyDailyLoginReward(userId: string, now = new Date()): Promise<LoginRewardResponse> {
  const today = utcDateKey(now);
  const yesterday = utcDateKey(new Date(now.getTime() - 24 * 60 * 60 * 1000));

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const user = await UserModel.findById(userId).exec();
    if (!user) throw new HttpError(401, 'Authenticated user no longer exists.');

    if (user.lastLoginRewardDate === today) {
      return { ...toUserResponse(user), dailyLoginReward: 0 };
    }

    const isConsecutiveDay = user.lastLoginRewardDate === yesterday;
    const nextStreak = isConsecutiveDay
      ? user.loginStreak >= 2
        ? user.loginStreak + 1
        : 2
      : 0;
    const reward = nextStreak >= 2
      ? calculateDailyLoginReward(user.experience || 0, nextStreak)
      : 0;
    const dateCondition = user.lastLoginRewardDate
      ? user.lastLoginRewardDate
      : { $in: [null, ''] };
    const updatedUser = await UserModel.findOneAndUpdate(
      { _id: userId, lastLoginRewardDate: dateCondition },
      {
        $inc: { currencyBalance: reward },
        $set: { loginStreak: nextStreak, lastLoginRewardDate: today },
      },
      { new: true },
    ).exec();

    if (updatedUser) return { ...toUserResponse(updatedUser), dailyLoginReward: reward };
  }

  throw new HttpError(409, 'Login reward was updated by another request. Please try again.');
}

async function grantInitialDopum(userId: string) {
  const user = await UserModel.findOneAndUpdate(
    { _id: userId, hasReceivedDopumGrant: { $ne: true } },
    {
      $inc: { currencyBalance: getInitialDopumGrant() },
      $set: { hasReceivedDopumGrant: true },
    },
    { new: true },
  ).exec();

  if (user) return user;

  const existingUser = await UserModel.findById(userId).exec();
  if (!existingUser) throw new HttpError(401, 'Authenticated user no longer exists.');
  return existingUser;
}

export async function registerUser(input: RegisterUserInput): Promise<LoginRewardResponse & { sessionVersion: number }> {
  const existingUser = await UserModel.findOne({ email: input.email.toLowerCase().trim() }).exec();

  if (existingUser) {
    throw new HttpError(409, 'Email is already registered.');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const createdUser = await UserModel.create({
    email: input.email.toLowerCase().trim(),
    passwordHash,
    name: input.name?.trim(),
  });

  // Every user gets a friend code up front
  await createFriendCode(createdUser.id);

  await grantInitialDopum(createdUser.id);
  const user = await applyDailyLoginReward(createdUser.id);
  return Object.assign(user, { sessionVersion: createdUser.sessionVersion ?? 0 });
}

export async function loginUser(input: LoginUserInput): Promise<LoginRewardResponse & { sessionVersion: number }> {
  const user = await UserModel.findOne({
    email: input.email.toLowerCase().trim(),
  }).exec();

  if (!user) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);

  if (!passwordMatches) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  await grantInitialDopum(user.id);
  const response = await applyDailyLoginReward(user.id);
  return Object.assign(response, { sessionVersion: user.sessionVersion ?? 0 });
}

export async function getUserById(userId: string): Promise<UserResponse> {
  const user = await UserModel.findById(userId).exec();

  if (!user) {
    throw new HttpError(401, 'Authenticated user no longer exists.');
  }

  return toUserResponse(user);
}

function hashResetToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getFrontendUrl(): string {
  return (process.env.FRONTEND_URL ?? 'http://localhost:5173').replace(/\/$/, '');
}

export async function requestPasswordReset(email: string): Promise<void> {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await UserModel.findOne({ email: normalizedEmail }).exec();

  if (!user) {
    return;
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetTokenHash = hashResetToken(resetToken);
  user.passwordResetExpiresAt = new Date(Date.now() + RESET_TOKEN_MINUTES * 60 * 1000);
  await user.save();

  const resetLink = `${getFrontendUrl()}/change-password?token=${resetToken}`;
  await sendPasswordResetEmail({ to: user.email, resetLink });
}

export async function changePassword(input: {
  token: string;
  password: string;
}): Promise<UserResponse & { sessionVersion: number }> {
  const tokenHash = hashResetToken(input.token);
  const user = await UserModel.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).exec();

  if (!user) {
    throw new HttpError(400, 'Password reset link is invalid or expired.');
  }

  user.passwordHash = await bcrypt.hash(input.password, 10);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  user.sessionVersion = (user.sessionVersion ?? 0) + 1;
  await user.save();

  return Object.assign(toUserResponse(user), { sessionVersion: user.sessionVersion });
}
