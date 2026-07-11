import { Schema, model, type HydratedDocument } from 'mongoose';
import type { RegisterUserInput } from '../types/user';

export interface User extends Omit<RegisterUserInput, 'password'> {
  passwordHash: string;
  passwordResetTokenHash?: string;
  passwordResetExpiresAt?: Date;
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
  },
  {
    timestamps: true,
  },
);

export const UserModel = model<User>('User', userSchema);
