import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { BoxIcon, GiftIcon, StarIcon } from '../components/icons';
import { ApiError, getProductById } from '../api/products';
import type { ProductView } from '../types/product';
import styles from './ProductViewPage.module.css';
import { useAuth } from '../hooks/useAuth';
import { ReviewModule } from '../components/ReviewModule';
import { getReviewsByProductId, submitReview } from '../api/reviews';
// Removed AuthDebug import
//imports below are for the add to cart star animation
import shootingStarGif from "../assets/shooting-star.gif";
import { animateStarToCart } from "../lib/animateStarToCart";
import { addCartItem } from '../api/cart';
import { publishCartCount } from '../lib/cartEvents';

const DEFAULT_RATING = 'No ratings yet';

export function ProductViewPage() {
	const { productId } = useParams<{ productId: string }>();
	const navigate = useNavigate();
	const [product, setProduct] = useState<ProductView | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [quantity, setQuantity] = useState(1);
	const [reviews, setReviews] = useState<any[]>([]);
	const [reviewsLoading, setReviewsLoading] = useState(false);
	const [reviewsError, setReviewsError] = useState<string | null>(null);

	// Use auth hook to check login state
	const { isLoggedIn, isLoading: isAuthLoading } = useAuth();
	const addToCartButtonRef = useRef<HTMLButtonElement | null>(null);

	useEffect(() => {
		const currentProductId = productId;

		if (typeof currentProductId !== 'string' || currentProductId.length === 0) {
			setIsLoading(false);
			setProduct(null);
			setError('No product id in the URL.');
			return;
		}

		let cancelled = false;

		async function loadProduct(id: string) {
			try {
				setIsLoading(true);
				const data = await getProductById(id);
				if (cancelled) {
					return;
				}

				setProduct(data);
				setError(null);
			} catch (error) {
				if (cancelled) {
					return;
				}

				const message = error instanceof ApiError ? error.message : 'Unable to load product.';
				setProduct(null);
				setError(message);
			} finally {
				if (!cancelled) {
					setIsLoading(false);
				}
			}
		}

		void loadProduct(currentProductId);

		return () => {
			cancelled = true;
		};
	}, [productId]);

	useEffect(() => {
		const currentProductId = productId;
		
		if (typeof currentProductId !== 'string' || currentProductId.length === 0) {
			return;
		}

		let cancelled = false;

		async function loadReviews(id: string) {
			try {
				setReviewsLoading(true);
				const data = await getReviewsByProductId(id);
				if (cancelled) {
					return;
				}

				setReviews(data);
				setReviewsError(null);
			} catch (error) {
				if (cancelled) {
					return;
				}

				const message = error instanceof ApiError ? error.message : 'Unable to load reviews.';
				setReviews([]);
				setReviewsError(message);
			} finally {
				if (!cancelled) {
					setReviewsLoading(false);
				}
			}
		}

		void loadReviews(currentProductId);

		return () => {
			cancelled = true;
		};
	}, [productId]);

	const imageContent = useMemo(() => {
		if (product?.listingImageURL) {
			return (
				<img
					src={product.listingImageURL}
					alt={product.name}
					className={styles.productImage}
				/>
			);
		}

		return (
			<div className={styles.imagePlaceholder}>
				<BoxIcon color="#9CA3AF" size={28} />
				<span className={styles.placeholderText}>Product image will appear here</span>
			</div>
		);
	}, [product]);

	const title = product?.name ?? 'Product title';
	
	// Calculate average rating from reviews
	const averageRating = useMemo(() => {
		if (!reviews || reviews.length === 0) {
			return DEFAULT_RATING;
		}
		
		const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
		const average = totalRating / reviews.length;
		
		// Format to always show 1 decimal place
		const formattedAverage = average.toFixed(1);
		
		// If exactly 1 star, show "star" instead of "stars"
		const starText = average === 1 ? 'star' : 'stars';
		
		return `${formattedAverage} ${starText}`;
	}, [reviews]);

	// Function to handle new review submission
	const handleNewReview = (newReview: any) => {
		setReviews(prevReviews => [...prevReviews, newReview]);
	};

	function handleAddToCart(): void {
		if (!product) {
			console.error('No product available to add to cart');
			return;
		}
		
		// Debug: Log the product and its ID to verify it's valid
		console.log('Product object:', product);
		console.log('Product ID:', product.id);
		console.log('Product ID type:', typeof product.id);
		console.log('Product ID length:', product.id?.length);
		
		// Validate that we have a proper product ID
		if (!product.id || typeof product.id !== 'string' || product.id.length === 0) {
			console.error('Invalid product ID:', product.id);
			return;
		}
		
		// Call the API to add item to cart
		addCartItem(product.id, quantity)
			.then(response => {
				// Update the cart count in the navbar
				publishCartCount(response.cart.itemCount);

				// Animate the star to cart (existing functionality)
				animateStarToCart(
					addToCartButtonRef.current,
					{
						imageUrl: shootingStarGif,
						duration: 2000,
					},
				);
			})
			.catch(error => {
				console.error('Failed to add item to cart:', error);
				// Handle error case - maybe show a notification
			});
	}

	// Acts like Buy Now, but hands the item off to the gifting flow instead of
	// checkout — the gifting page currently reads its items from the cart, so
	// this puts the item there and sends the user straight on.
	function handleAddAsGift(): void {
		if (!product || !product.id) {
			console.error('No product available to add as a gift');
			return;
		}

		addCartItem(product.id, quantity)
			.then(response => {
				publishCartCount(response.cart.itemCount);
				navigate('/gifting');
			})
			.catch(error => {
				console.error('Failed to add item as a gift:', error);
			});
	}

	return (
		<div className={styles.page}>
			<div className={styles.sticker} />
			<Navbar activeItem={undefined} />

			<main className={styles.main}>
				{!isLoading && error ? (
					<section className={styles.notFoundCard}>
						<p className={styles.department}>Product not found</p>
						<h1 className={styles.notFoundTitle}>We could not load this product.</h1>
						<p className={styles.notFoundText}>
							The product may have been removed or the link may be invalid.
						</p>
					</section>
				) : null}

				{!isLoading && !error ? (
				<div className={styles.grid}>
					<section className={styles.leftColumn}>
						<div className={styles.imagePanel}>
							{isLoading && <div className={styles.skeletonLarge} />}
							{!isLoading && !error && imageContent}
							{!isLoading && error && (
								<div className={styles.imagePlaceholder}>
									<BoxIcon color="#9CA3AF" size={28} />
									<span className={styles.placeholderText}>Image unavailable for now</span>
								</div>
							)}
						</div>

						<div className={styles.actionPanel}>
							<div className={styles.quantityRow}>
								<button type="button" className={styles.quantityButton} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
									-
								</button>
								<div className={styles.quantityValue}>{quantity}</div>
								<button type="button" className={styles.quantityButton} onClick={() => setQuantity((value) => value + 1)}>
									+
								</button>
							</div>

							<div className={styles.buttonRow}>
								<button type="button" className={styles.buyButton}>
									Buy Now
								</button>
								<button ref = {addToCartButtonRef} type="button" className={styles.cartButton} onClick = {handleAddToCart}>
									Add to Cart
								</button>
								<button type="button" className={styles.giftButton} onClick={handleAddAsGift}>
									<GiftIcon color="#ffffff" size={16} />
									Add as Gift
								</button>
							</div>
						</div>
					</section>

					<section className={styles.rightPanel}>
						<div className={styles.infoCard}>
							<p className={styles.department}>{product?.department ?? 'Department'}</p>
							<h1 className={styles.title}>{title}</h1>

							<div className={styles.ratingRow}>
								<div className={styles.starWrap}>
									<StarIcon color="#FFDD00" />
								</div>
								<span className={styles.ratingValue}>{averageRating}</span>
							</div>

							<div className={styles.detailBlock}>
								<div className={styles.detailLabel}>Price</div>
								<div className={styles.detailValue}>{product ? `$${product.price.toFixed(2)}` : '—'}</div>
							</div>

							<div className={styles.detailBlock}>
								<div className={styles.detailLabel}>Overview</div>
								<div className={styles.detailText}>
									{isLoading && <div className={styles.skeletonLineLong} />}
									{!isLoading && error && <span>{error}</span>}
									{!isLoading && !error && (
										<span>{product?.description ?? 'More product details will live here.'}</span>
									)}
								</div>
							</div>

							<div className={styles.detailGrid}>
                                {/* Placeholder stock indicator */}
								<div className={styles.miniCard}>
									<span className={styles.detailLabel}>Availability</span>
									<span className={styles.detailValue}>In stock</span>
								</div>
							</div>
							
							{/* Reviews Section */}
							<div className={styles.reviewsSection}>
								<h2 className={styles.reviewsHeader}>Reviews</h2>
								
								{/* Review Module - Conditionally rendered based on auth state */}
							 {!isAuthLoading && (
								 <ReviewModule 
								   productId={productId ?? ''} 
								   isLoggedIn={isLoggedIn}
								   onNewReview={handleNewReview}
								 />
							 )}
								
								{/* Existing reviews section */}
								<div className={styles.reviewsList}>
									{reviewsLoading ? (
										<div className={styles.loadingText}>Loading reviews...</div>
									) : reviewsError ? (
										<div className={styles.errorText}>{reviewsError}</div>
									) : reviews.length > 0 ? (
										reviews
											.slice() // Create a copy to avoid mutating the original array
											.sort((a, b) => b.rating - a.rating) // Sort by rating descending
											.map((review) => (
											<div key={review.id} className={styles.reviewCard}>
												<div className={styles.reviewHeader}>

													<span className={styles.reviewUser}>
														{review.user?.name || 'Anonymous User'}
													</span>
													<div className={styles.starRating}>
														{[1, 2, 3, 4, 5].map((star) => (
															<span 
																key={star} 
																className={star <= review.rating ? styles.filledStar : styles.emptyStar}
															>
																★
															</span>
														))}
													</div>
												</div>
												<div className={styles.reviewContent}>
													{review.content.split('\n').map((line: string, index: number) => (
														<span key={index}>
															{line}
															<br />
														</span>
													))}
												</div>
												<div className={styles.reviewDate}>
													{new Date(review.createdAt).toLocaleDateString()}
												</div>
											</div>
										))
									) : (
										<div className={styles.noReviewsPlaceholder}>
											No reviews for this product yet.
										</div>
									)}
								</div>
							</div>
						</div>
					</section>
				</div>
				) : null}
			</main>
		</div>
	);
}
