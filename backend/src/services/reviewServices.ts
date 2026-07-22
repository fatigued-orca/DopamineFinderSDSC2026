import { Types } from 'mongoose';
import ReviewModel, { IReview } from '../models/reviewModel';
import type { ReviewInput } from '../types/reviewTypes';
import { HttpError } from '../utils/httpError';

export async function createReview(input: ReviewInput): Promise<IReview> {
  const createdReview = await ReviewModel.create({
    rating: input.rating,
    review: input.review.trim(),
    productId: input.productId,
    userId: input.userId,
  });
  return createdReview;
}

export async function getReviewById(reviewId: string): Promise<IReview> {
  if (!Types.ObjectId.isValid(reviewId)) {
    throw new HttpError(400, 'Invalid review id.');
  }

  const review = await ReviewModel.findById(reviewId).exec();

  if (!review) {
    throw new HttpError(404, 'Review not found.');
  }
  return review;
}

export async function listReviews(): Promise<IReview[]> {
  return ReviewModel.find().sort({ createdAt: -1 }).exec();
}

export async function listReviewsByUser(userId: string): Promise<IReview[]> {
  if (!Types.ObjectId.isValid(userId)) {
    throw new HttpError(400, 'Invalid user id.');
  }

  return ReviewModel.find({ userId }).sort({ createdAt: -1 }).exec();
}

export async function listReviewsByProduct(productId: string): Promise<IReview[]> {
  if (!Types.ObjectId.isValid(productId)) {
    throw new HttpError(400, 'Invalid product id.');
  }

  return ReviewModel.find({ productId }).sort({ createdAt: -1 }).exec();
}

export async function deleteReview(reviewId: string): Promise<IReview> {
  if (!Types.ObjectId.isValid(reviewId)) {
    throw new HttpError(400, 'Invalid review id.');
  }

  const deletedReview = await ReviewModel.findByIdAndDelete(reviewId).exec();

  if (!deletedReview) {
    throw new HttpError(404, 'Review not found.');
  }
  return deletedReview;
}

export async function updateReview(reviewId: string, input: ReviewInput): Promise<IReview> {
  if (!Types.ObjectId.isValid(reviewId)) {
    throw new HttpError(400, 'Invalid review id.');
  }

  const updatedReview = await ReviewModel.findByIdAndUpdate(
    reviewId,
    {
      rating: input.rating,
      review: input.review.trim(),
      productId: input.productId,
      userId: input.userId,
    },
    { new: true, runValidators: true },
  ).exec();

  if (!updatedReview) {
    throw new HttpError(404, 'Review not found.');
  }
  return updatedReview;
}