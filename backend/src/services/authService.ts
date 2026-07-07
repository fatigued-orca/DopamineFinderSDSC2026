import bcrypt from 'bcrypt';
import { UserModel } from '../models/user';
import type { RegisterUserInput, LoginUserInput, UserResponse } from '../types/user';
import { HttpError } from '../utils/httpError';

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