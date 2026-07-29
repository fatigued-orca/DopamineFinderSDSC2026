import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { BoxIcon, StarIcon } from '../components/icons';
import { ApiError, getProductById } from '../api/products';
import type { ProductView } from '../types/product';
import styles from './ProductViewPage.module.css';
//imports below are for the add to cart star animation
import shootingStarGif from "../assets/shooting-star.gif";
import { animateStarToCart } from "../lib/animateStarToCart";

const DEFAULT_RATING = 'No ratings yet';

export function ProductViewPage() {
	const { productId } = useParams<{ productId: string }>();
	const [product, setProduct] = useState<ProductView | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [quantity, setQuantity] = useState(1);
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
	const rating = DEFAULT_RATING;

	function handleAddToCart(): void {
		animateStarToCart(
			addToCartButtonRef.current,
			{
				imageUrl: shootingStarGif,
				duration: 2000,
			},
		);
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
								<span className={styles.ratingValue}>{rating}</span>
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
								<div className={styles.reviewsList}>
									<div className={styles.noReviewsPlaceholder}>
										No reviews for this product yet.
									</div>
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
