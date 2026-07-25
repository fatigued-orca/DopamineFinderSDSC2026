import { Schema, model, type HydratedDocument } from 'mongoose';

export interface AccountDocument {
  name: string;
  email: string;
  passwordHash: string;
  address?: {
    line1: string;
    city: string;
    state: string;
    zip: string;
  };
  cart: Array<{ productId: string; quantity: number }>;
  createdAt: Date;
  updatedAt: Date;
}

const accountSchema = new Schema<AccountDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    address: {
      line1: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      zip: { type: String, trim: true },
    },
    cart: [{ productId: { type: String, required: true }, quantity: { type: Number, required: true, min: 1 } }],
  },
  { timestamps: true },
);

export type AccountModelDocument = HydratedDocument<AccountDocument>;
export const AccountModel = model<AccountDocument>('Account', accountSchema);
