import { Schema, model, Types, type HydratedDocument } from 'mongoose';
import type { RegisterUserInput } from '../types/user';
import type { LeagueTier } from '../types/leaderboard';
import type { AvatarConfig } from "../types/avatar";
import { DEFAULT_AVATAR } from "../data/avatarCatalog";

export interface User extends Omit<RegisterUserInput, 'password'> {
  passwordHash: string;
  passwordResetTokenHash?: string;
  passwordResetExpiresAt?: Date;
  sessionVersion: number;
  orders: Types.ObjectId[];
  friendCode?: string;
  currencyBalance: number;
  hasReceivedDopumGrant: boolean;
  loginStreak: number;
  lastLoginRewardDate?: string;
  experience: number;
  // Weekly League fields: `experience` above is the all-time total, while
  // `weeklyXP` is the value ranked within the current league cohort and is
  // reset to 0 on each promotion/demotion pass.
  weeklyXP: number;
  currentTier: LeagueTier;
  currentCohortId: Types.ObjectId | null;
  lastXPReset: Date | null;
  avatar: AvatarConfig;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<User>;

const avatarSchema = new Schema<AvatarConfig>(
  {
    skinId: {
      type: String,
      required: true,
    },
    hairId: {
      type: String,
      default: null,
    },
    faceId: {
      type: String,
      required: true,
    },
    bottomId: {
      type: String,
      required: true,
    },
    topId: {
      type: String,
      required: true,
    },
    itemId: {
      type: String,
      default: null,
    },
  },
  {
    _id: false,
  }
);

const userSchema = new Schema<User>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 255,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    passwordResetTokenHash: {
      type: String,
    },
    passwordResetExpiresAt: {
      type: Date,
    },
    sessionVersion: {
      type: Number,
      default: 0,
      min: 0,
    },
    name: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    orders: {
      type: [{ type: Schema.Types.ObjectId, ref: 'Order' }],
      default: [],
    },
    friendCode: {
      type: String,
      trim: true,
      maxlength: 8,
      unique: true,
      sparse: true,
    },
    currencyBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    hasReceivedDopumGrant: {
      type: Boolean,
      default: false,
    },
    loginStreak: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastLoginRewardDate: {
      type: String,
    },
    experience: {
      type: Number,
      default: 0,
    },
    weeklyXP: {
      type: Number,
      default: 0,
    },
    currentTier: {
      type: String,
      enum: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Emerald'],
      default: 'Bronze',
    },
    currentCohortId: {
      type: Schema.Types.ObjectId,
      ref: 'LeaderboardCohort',
      default: null,
    },
    lastXPReset: {
      type: Date,
      default: null,
    },
    avatar: {
      type: avatarSchema,
      default: () => ({ ...DEFAULT_AVATAR }),
    }
  },
  {
    timestamps: true,
  },
);

export const UserModel = model<User>('User', userSchema);
