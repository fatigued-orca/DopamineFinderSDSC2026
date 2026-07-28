import { Types } from 'mongoose';
import ReviewModel, { IReview } from '../models/reviewModel';
import type { ReviewInput, ShapedReview } from '../types/reviewTypes';
import { HttpError } from '../utils/httpError';
import { shapeReview } from './reviewTransforms';

export async function createReview(input: ReviewInput): Promise<ShapedReview> {
  const createdReview = await ReviewModel.create({
    rating: input.rating,
    review: input.review.trim(),
    productId: input.productId,
    userId: input.userId,
  });
  
  // Populate userId and transform the result
  const populatedReview = await createdReview.populate('userId', 'name');
  return shapeReview(populatedReview);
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

export async function listReviews(): Promise<ShapedReview[]> {
  const reviews = await ReviewModel.find().populate('userId', 'name').sort({ createdAt: -1 }).exec();
  return reviews.map(review => shapeReview(review));
}

export async function listReviewsByUser(userId: string): Promise<ShapedReview[]> {
  if (!Types.ObjectId.isValid(userId)) {
    throw new HttpError(400, 'Invalid user id.');
  }

  const reviews = await ReviewModel.find({ userId }).populate('userId', 'name').sort({ createdAt: -1 }).exec();
  return reviews.map(review => shapeReview(review));
}

export async function listReviewsByProduct(productId: string): Promise<ShapedReview[]> {
  if (!Types.ObjectId.isValid(productId)) {
    throw new HttpError(400, 'Invalid product id.');
  }

  // Ensure we're properly populating the user data and returning consistent structure
  const reviews = await ReviewModel.find({ productId })
    .populate('userId', 'name')
    .sort({ createdAt: -1 })
    .exec();

  // Transform to ensure consistent structure for frontend consumption
  return reviews.map(review => shapeReview(review));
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

export async function updateReview(reviewId: string, input: ReviewInput): Promise<ShapedReview> {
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
  
  // Populate userId and transform the result
  const populatedReview = await updatedReview.populate('userId', 'name');
  return shapeReview(populatedReview);
}