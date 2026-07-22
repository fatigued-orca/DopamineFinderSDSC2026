import { Router } from 'express';
import {
  createReviewController,
  deleteReviewController,
  editReview,
  getAllReviews,
  getReview,
  getReviewsByProduct,
  getReviewsByUser,
} from '../controllers/reviewController';
import { validateReviewBody } from '../middleware/validateReviewBody';

const reviewRoutes = Router();

reviewRoutes.get('/', getAllReviews);
reviewRoutes.get('/user/:userId', getReviewsByUser);
reviewRoutes.get('/product/:productId', getReviewsByProduct);
reviewRoutes.get('/:reviewId', getReview);
reviewRoutes.post('/', validateReviewBody, createReviewController);
reviewRoutes.put('/:reviewId', validateReviewBody, editReview);
reviewRoutes.delete('/:reviewId', deleteReviewController);

export { reviewRoutes };