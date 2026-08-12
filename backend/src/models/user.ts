import { Schema, model, Types, type HydratedDocument } from 'mongoose';
import type { RegisterUserInput } from '../types/user';

export interface User extends Omit<RegisterUserInput, 'password'> {
  passwordHash: string;
  passwordResetTokenHash?: string;
  passwordResetExpiresAt?: Date;
  orders: Types.ObjectId[];
  friendCode?: string;
  currencyBalance: number;
  hasReceivedDopumGrant: boolean;
  dailyCardFlipRewardRound?: string;
  loginStreak: number;
  lastLoginRewardDate?: string;
  experience: number;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<User>;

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
    dailyCardFlipRewardRound: {
      type: String,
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
    }
  },
  {
    timestamps: true,
  },
);

export const UserModel = model<User>('User', userSchema);
