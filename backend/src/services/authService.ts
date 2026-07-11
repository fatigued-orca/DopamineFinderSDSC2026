import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { UserModel } from '../models/user';
import type { RegisterUserInput, LoginUserInput, UserResponse } from '../types/user';
import { sendPasswordResetEmail } from './emailService';
import { HttpError } from '../utils/httpError';

const RESET_TOKEN_MINUTES = 30;

function toUserResponse(user: {
  id: string;
  email: string;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
}): UserResponse {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function registerUser(input: RegisterUserInput): Promise<UserResponse> {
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

  return toUserResponse(createdUser);
}

export async function loginUser(input: LoginUserInput): Promise<UserResponse> {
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

  return toUserResponse(user);
}

function hashResetToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getFrontendUrl(): string {
  return process.env.FRONTEND_URL ?? 'http://localhost:5173';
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
}): Promise<UserResponse> {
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
  await user.save();

  return toUserResponse(user);
}

export async function listGoogleChooserUsers(): Promise<Array<Pick<UserResponse, 'id' | 'email' | 'name'>>> {
  const users = await UserModel.find({}, { email: 1, name: 1 }).sort({ email: 1 }).exec();

  return users.map((user) => ({
    id: user.id,
    email: user.email,
    name: user.name,
  }));
}

export async function loginWithGoogleChooser(email: string): Promise<UserResponse> {
  const user = await UserModel.findOne({ email: email.toLowerCase().trim() }).exec();

  if (!user) {
    throw new HttpError(404, 'User not found.');
  }

  return toUserResponse(user);
}
