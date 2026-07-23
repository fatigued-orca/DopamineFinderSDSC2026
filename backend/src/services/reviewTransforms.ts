import { IReview } from '../models/reviewModel';
import type { ShapedReview } from '../types/reviewTypes';

/**
 * Transforms a raw Mongoose review document into a consistent shape for the frontend
 * @param review - The raw Mongoose review document
 * @returns A transformed review object with consistent structure for frontend consumption
 */
export function shapeReview(review: IReview): ShapedReview {
  // Convert to plain object if needed
  const reviewObj = review.toObject ? review.toObject() : review;
  
  // Build user object from populated userId or fallback to anonymous
  if (reviewObj.userId && typeof reviewObj.userId === 'object' && reviewObj.userId.name) {
    reviewObj.user = {
      id: reviewObj.userId._id || reviewObj.userId.id,
      name: reviewObj.userId.name
    };
  } else {
    reviewObj.user = {
      id: '',
      name: 'Anonymous User'
    };
  }
  
  // Rename review field to content for frontend consistency
  reviewObj.content = reviewObj.review;
  delete reviewObj.review; // Remove the original field to avoid confusion
  
  // Convert Date objects to ISO strings for frontend consistency
  reviewObj.createdAt = reviewObj.createdAt instanceof Date ? reviewObj.createdAt.toISOString() : reviewObj.createdAt;
  reviewObj.updatedAt = reviewObj.updatedAt instanceof Date ? reviewObj.updatedAt.toISOString() : reviewObj.updatedAt;
  
  return reviewObj as ShapedReview;
}