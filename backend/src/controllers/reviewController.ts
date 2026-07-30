import type { Request, Response } from 'express';
import {
  createReview,
  deleteReview,
  getReviewById,
  listReviews,
  listReviewsByProduct,
  listReviewsByUser,
  updateReview,
} from '../services/reviewServices';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';
import type { AuthenticatedRequest } from '../middleware/requireAuth';

export const getAllReviews = asyncHandler(async (_request: Request, response: Response) => {
  const reviews = await listReviews();
  response.json(reviews);
});

export const getReviewsByUser = asyncHandler(async (request: Request, response: Response) => {
  const { userId } = request.params;

  if (Array.isArray(userId)) {
    throw new HttpError(400, 'Invalid user id.');
  }

  const reviews = await listReviewsByUser(userId);
  response.json(reviews);
});

export const getReviewsByProduct = asyncHandler(async (request: Request, response: Response) => {
  const { productId } = request.params;

  if (Array.isArray(productId)) {
    throw new HttpError(400, 'Invalid product id.');
  }

  const reviews = await listReviewsByProduct(productId);
  response.json(reviews);
});

export const createReviewController = asyncHandler(async (request: Request, response: Response) => {
  const authenticatedRequest = request as AuthenticatedRequest;
  const createdReview = await createReview({
    ...request.body,
    userId: authenticatedRequest.userId,
  });
  response.status(201).json(createdReview);
});

export const editReview = asyncHandler(async (request: Request, response: Response) => {
  const { reviewId } = request.params;

  if (Array.isArray(reviewId)) {
    throw new HttpError(400, 'Invalid review id.');
  }

  const updatedReview = await updateReview(reviewId, request.body);
  response.json(updatedReview);
});

export const deleteReviewController = asyncHandler(async (request: Request, response: Response) => {
  const { reviewId } = request.params;

  if (Array.isArray(reviewId)) {
    throw new HttpError(400, 'Invalid review id.');
  }

  const deletedReview = await deleteReview(reviewId);
  response.json(deletedReview);
});

export const getReview = asyncHandler(async (request: Request, response: Response) => {
  const { reviewId } = request.params;

  if (Array.isArray(reviewId)) {
    throw new HttpError(400, 'Invalid review id.');
  }

  const review = await getReviewById(reviewId);
  response.json(review);
});