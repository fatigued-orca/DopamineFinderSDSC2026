import { useEffect, useRef, useState } from 'react';
import styles from '../pages/ProductViewPage.module.css';
import { submitReview, ApiError } from '../api/reviews';

interface ReviewModuleProps {
  productId: string;
  isLoggedIn: boolean;
  onNewReview?: (newReview: any) => void;
}

export function ReviewModule({ productId, isLoggedIn, onNewReview }: ReviewModuleProps) {
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reviewTextAreaRef = useRef<HTMLTextAreaElement | null>(null);

  // For debugging - show what we think the auth state is
  useEffect(() => {
    console.log('ReviewModule - isLoggedIn:', isLoggedIn);
  }, [isLoggedIn]);

  useEffect(() => {
    const textArea = reviewTextAreaRef.current;

    if (!textArea) {
      return;
    }

    textArea.style.height = 'auto';
    textArea.style.height = `${textArea.scrollHeight}px`;
  }, [reviewText]);

  const validateReview = () => {
    if (rating === 0 && reviewText.trim() === '') {
      return 'Rating and review are required';
    }
    if (rating === 0) {
      return 'Rating required';
    }
    if (reviewText.trim() === '') {
      return 'Review required';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate before submission
    const validationError = validateReview();
    if (validationError) {
      setError(validationError);
      return;
    }

    // Additional check for login status
    if (!isLoggedIn) {
      setError('Please log in to submit a review');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    
    try {
      // In a real app, this would make an API call to submit the review
      console.log('Submitting review:', { productId, rating, reviewText });
      
      const reviewData = await submitReview({
        productId,
        rating,
        review: reviewText
      });
      
      console.log('Review submitted successfully:', reviewData);
      
      // Notify parent component about the new review
      if (onNewReview) {
        onNewReview(reviewData);
      }
      
      setSubmitSuccess(true);
      setRating(0);
      setReviewText('');
      
      // Reset success message after 3 seconds
      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to submit review:', error);
      
      if (error instanceof ApiError) {
        setError(error.message);
      } else {
        setError('Failed to submit review. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show login prompt if not logged in
  if (!isLoggedIn) {
    return (
      <p className={styles.detailLabel}>Log in to review this product!
        </p>
    );
  }

  // Show review form if logged in
  return (
    <div className={styles.reviewFormSection}>
      <h3 className={styles.reviewFormHeader}>Write a Review</h3>
      
      <form onSubmit={handleSubmit}>
        <div className={styles.detailBlock}>
          <label className={styles.detailLabel}>Rating:</label>
          <div className={styles.starRatingContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`${styles.starButton} ${star <= rating ? styles.filledStar : styles.emptyStar}`}
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} stars`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <div className={styles.detailBlock}>
          <label htmlFor="reviewText" className={styles.detailLabel}>Your Review:</label>
          <textarea
            ref={reviewTextAreaRef}
            id="reviewText"
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            onInput={(e) => {
              const textArea = e.currentTarget;
              textArea.style.height = 'auto';
              textArea.style.height = `${textArea.scrollHeight}px`;
            }}
            maxLength={2500}
            placeholder="Share your experience with this product..."
            className={styles.reviewTextarea}
            rows={4}
            // Make textarea scale with content
            style={{ 
              resize: 'none',
              minHeight: '100px',
              overflow: 'hidden',
            }}
          />
          <div className={styles.detailLabel}>
            {reviewText.length}/2500 characters
          </div>
        </div>

        {error && (
          <div className={styles.detailText} style={{ color: 'red' }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          className={`${styles.buyButton} ${styles.wide} dpmn-button dpmn-button-pink dpmn-button-pill`}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Post Review'}
        </button>
        
        {submitSuccess && (
          <div className={styles.detailText}>
            Review submitted successfully!
          </div>
        )}
      </form>
    </div>
  );
}