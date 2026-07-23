import type { Types } from 'mongoose';

export interface ReviewInput {
  rating: number;
  review: string;
  productId: Types.ObjectId;
  userId: Types.ObjectId;
}

export interface ShapedReview {
  _id: Types.ObjectId;
  productId: Types.ObjectId;
  user: {
    id: string;
    name: string;
  };
  rating: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}