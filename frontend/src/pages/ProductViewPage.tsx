import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { BackgroundStickers } from '../components/BackgroundStickers';
import { BoxIcon, GiftIcon, HeartIcon, StarIcon } from '../components/icons';
import { ApiError, getProductById } from '../api/products';
import type { ProductView } from '../types/product';
import styles from './ProductViewPage.module.css';
import { useAuth } from '../hooks/useAuth';
import { useWishlist } from '../hooks/useWishlist';
import { useToast, ToastStack } from '../components/Toast';
import { ReviewModule } from '../components/ReviewModule';
import { getReviewsByProductId } from '../api/reviews';
import { DPMNcoloring } from '../lib/dpmncoloring';
// Removed AuthDebug import
//imports below are for the add to cart star animation
import shootingStarGif from "../assets/shooting-star.gif";
import { animateStarToCart } from "../lib/animateStarToCart";
import { addCartItem, clearCart, getCart } from '../api/cart';
import { stashCartItemsIfAbsent } from '../lib/cartStash';
import { publishCartCount } from '../lib/cartEvents';

const DEFAULT_RATING = 'No ratings yet';

export function ProductViewPage() {
	const { productId } = useParams<{ productId: string }>();
	const navigate = useNavigate();
	const location = useLocation();
	const [product, setProduct] = useState<ProductView | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [quantity, setQuantity] = useState(1);
	const [reviews, setReviews] = useState<any[]>([]);
	const [reviewsLoading, setReviewsLoading] = useState(false);
	const [reviewsError, setReviewsError] = useState<string | null>(null);
	const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);

	// Use auth hook to check login state
	const { isLoggedIn, isLoading: isAuthLoading } = useAuth();
	const addToCartButtonRef = useRef<HTMLButtonElement | null>(null);

	const {
		userId: wishlistUserId,
		boards: wishlistBoards,
		items: wishlistItems,
		addItem: addWishlistItem,
		moveItem: moveWishlistItem,
	} = useWishlist();
	const { toasts, showToast } = useToast();
	const [isWishlistMenuOpen, setIsWishlistMenuOpen] = useState(false);
	const wishlistMenuRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!isWishlistMenuOpen) return;
		function handleClickOutside(e: MouseEvent) {
			if (wishlistMenuRef.current && !wishlistMenuRef.current.contains(e.target as Node)) {
				setIsWishlistMenuOpen(false);
			}
		}
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, [isWishlistMenuOpen]);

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
				<BoxIcon color="var(--muted-foreground)" size={28} />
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

	// "Buy Now" reuses the same cart pipeline as "Add to Cart" — it puts the
	// item on the server-side cart and jumps straight to checkout.
	function handleBuyNow(): void {
		if (!product) {
			return;
		}

		addCartItem(product.id, quantity)
			.then((response) => {
				publishCartCount(response.cart.itemCount);
				navigate('/checkout');
			})
			.catch((error) => {
				showToast(error instanceof ApiError ? error.message : 'Something went wrong. Please try again.');
			});
	}

	const wishlistEntry = product ? wishlistItems.find((item) => item.productId === product.id) : undefined;

	function handleOpenWishlistMenu(): void {
		if (!wishlistUserId) {
			showToast('Log in to save items to your wishlist.');
			return;
		}
		setIsWishlistMenuOpen((open) => !open);
	}

	async function handleSelectWishlistBoard(boardId: string): Promise<void> {
		if (!product) {
			return;
		}

		const board = wishlistBoards.find((b) => b.id === boardId);

		if (wishlistEntry?.boardId === boardId) {
			if (board) showToast(`Already on "${board.name}"`);
			setIsWishlistMenuOpen(false);
			return;
		}

		try {
			if (wishlistEntry) {
				await moveWishlistItem(wishlistEntry.id, boardId);
			} else {
				await addWishlistItem(product.id, boardId);
			}
			if (board) showToast(`Saved to "${board.name}"`);
		} catch (error) {
			showToast(error instanceof ApiError ? error.message : 'Something went wrong. Please try again.');
		}
		setIsWishlistMenuOpen(false);
	}

	// React Router gives the initial history entry (a fresh page load or a
	// typed/shared URL) the key "default" — any other key means the user
	// navigated here from somewhere else in the app, so going back one step
	// in history returns them to wherever that was.
	const canGoBack = location.key !== 'default';
	// Acts like Buy Now, but hands the item off to the gifting flow instead of
	// checkout — the gifting page reads its item from the cart, so this puts
	// the item there and sends the user straight on. Gifting is limited to a
	// single product at a time (quantity is still adjustable), so the cart is
	// cleared first — otherwise anything already sitting in the user's
	// regular cart would tag along into the gift. Whatever was there gets
	// stashed first and restored once the gift flow is done (see
	// CheckoutPage's post-checkout restore, and CartPage's on-visit fallback
	// for an abandoned gift flow).
	function handleAddAsGift(): void {
		if (!product || !product.id) {
			console.error('No product available to add as a gift');
			return;
		}

		getCart()
			.then((cart) => {
				stashCartItemsIfAbsent(cart.items.map((item) => ({ productId: item.productId, quantity: item.quantity })));
				return clearCart();
			})
			.then(() => addCartItem(product.id, quantity))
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
			<ToastStack toasts={toasts} />
			<BackgroundStickers isDark={false} showSky hoverColor={hoveredCardColor}>
				<Navbar activeItem="Home" />

				<main className={`${styles.main} dpmn-section`}>
					{canGoBack && (
						<button type="button" className={styles.backLink} onClick={() => navigate(-1)}>
							<span aria-hidden="true">←</span>
							Back
						</button>
					)}

					{!isLoading && error ? (
						<section className={`${styles.notFoundCard} dpmn-card dpmn-card-padded`}>
							<p className={`${styles.department} dpmn-eyebrow dpmn-eyebrow-pink`}>Product not found</p>
							<h1 className={`${styles.notFoundTitle} dpmn-page-title`}>We could not load this product.</h1>
							<p className={styles.notFoundText}>
								The product may have been removed or the link may be invalid.
							</p>
						</section>
					) : null}

					{!isLoading && !error ? (
					<div className={styles.grid}>
						<section className={styles.leftColumn}>
							<div
								className={`${styles.imagePanel} dpmn-card-playful card-1 dpmn-card-orange`}
								onMouseEnter={() => setHoveredCardColor(DPMNcoloring.orange)}
								onMouseLeave={() => setHoveredCardColor(null)}
							>
								{isLoading && <div className={styles.skeletonLarge} />}
								{!isLoading && !error && imageContent}
								{!isLoading && error && (
									<div className={styles.imagePlaceholder}>
										<BoxIcon color="var(--muted-foreground)" size={28} />
										<span className={styles.placeholderText}>Image unavailable for now</span>
									</div>
								)}
							</div>

							<div
								className={`${styles.actionPanel} dpmn-card-playful card-2 dpmn-card-pink`}
								onMouseEnter={() => setHoveredCardColor(DPMNcoloring.pink)}
								onMouseLeave={() => setHoveredCardColor(null)}
							>
								<div className={styles.quantityRow}>
									<button
										type="button"
										className={`${styles.quantityButton} dpmn-button dpmn-button-secondary dpmn-button-pill`}
										onClick={() => setQuantity((value) => Math.max(1, value - 1))}
									>
										-
									</button>
									<div className={styles.quantityValue}>{quantity}</div>
									<button
										type="button"
										className={`${styles.quantityButton} dpmn-button dpmn-button-secondary dpmn-button-pill`}
										onClick={() => setQuantity((value) => value + 1)}
									>
										+
									</button>
									<div className={styles.wishlistMenuWrap} ref={wishlistMenuRef}>
										<button
											type="button"
											className={`${styles.wishlistButton} dpmn-button dpmn-button-secondary dpmn-button-pill`}
											onClick={handleOpenWishlistMenu}
											aria-label="Move to board"
										>
											<HeartIcon color="#FF006D" size={13} />
										</button>
										{isWishlistMenuOpen && (
											<div className={styles.wishlistMenu}>
												<div className={styles.wishlistMenuLabel}>Move to board</div>
												{wishlistBoards.map((board) => (
													<button
														key={board.id}
														type="button"
														className={`${styles.wishlistMenuItem} ${board.id === wishlistEntry?.boardId ? styles.wishlistMenuItemActive : ''}`}
														onClick={() => handleSelectWishlistBoard(board.id)}
													>
														{board.name}
														{board.id === wishlistEntry?.boardId && <span className={styles.wishlistMenuCheck}>✓</span>}
													</button>
												))}
											</div>
										)}
									</div>
								</div>

								<div className={styles.buttonRow}>
									<button
										type="button"
										className={`${styles.buyButton} dpmn-button dpmn-button-pink dpmn-button-pill`}
										onClick={handleBuyNow}
									>
										Buy Now
									</button>
									<button
										ref={addToCartButtonRef}
										type="button"
										className={`${styles.cartButton} dpmn-button dpmn-button-dark dpmn-button-pill`}
										onClick={handleAddToCart}
									>
										Add to Cart
									</button>
									<button
										type="button"
										className={`${styles.giftButton} dpmn-button dpmn-button-violet dpmn-button-pill`}
										onClick={handleAddAsGift}
									>
										<GiftIcon color="#ffffff" size={16} />
										Add as Gift
									</button>
								</div>
							</div>
						</section>

						<section className={styles.rightPanel}>
							<div
								className={`${styles.infoCard} dpmn-card-playful card-3 dpmn-card-gold`}
								onMouseEnter={() => setHoveredCardColor(DPMNcoloring.gold)}
								onMouseLeave={() => setHoveredCardColor(null)}
							>
								<p className={`${styles.department} dpmn-eyebrow dpmn-eyebrow-pink`}>{product?.department ?? 'Department'}</p>
								<h1 className={`${styles.title} dpmn-page-title`}>{title}</h1>

								<div className={styles.ratingRow}>
									<div className={styles.starWrap}>
										<StarIcon color="var(--dpmn-gold)" />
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
										<span className="dpmn-badge dpmn-badge-success">In stock</span>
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
			</BackgroundStickers>
		</div>
	);
}
