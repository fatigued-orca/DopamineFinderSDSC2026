import type { Types } from 'mongoose';

export interface ReviewInput {
  rating: number;
  review: string;
  productId: Types.ObjectId;
  userId: Types.ObjectId;
}

export interface Review extends ReviewInput {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}