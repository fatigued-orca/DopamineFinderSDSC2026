type AnimateStarToCartOptions = {
	imageUrl: string;
	duration?: number;
};

export function animateStarToCart(startElement: HTMLElement | null, options: AnimateStarToCartOptions): void {
	if (!startElement) {
		return;
	}

	const targetElement = findVisibleCartTarget();

	if (!targetElement) {
		console.warn("No visible cart target was found.");
		return;
	}

	const startRect = startElement.getBoundingClientRect();
	const targetRect = targetElement.getBoundingClientRect();

	const startX = startRect.left + startRect.width / 2;
	const startY = startRect.top + startRect.height / 2;

	const targetX = targetRect.left + targetRect.width / 2;
	const targetY = targetRect.top + targetRect.height / 2;

	/*
	 * Scale the curve according to the distance between the two buttons.
	 * This keeps the general red-line shape on different screen sizes.
	 */
	const verticalDistance = Math.max(200, Math.abs(startY - targetY));

	const horizontalDirection = targetX < startX ? -1 : 1;

	const lowerLoopWidth = Math.min(1200, verticalDistance * 0.3);

	const upperLoopWidth = Math.min(1200, verticalDistance * 0.18);

	const middleSweep = Math.min(170, verticalDistance * 0.35);

	/*
	 * the star's journey
	 * 1. Begins at Add to Cart button
	 * 2. Creates a small loop near the button
	 * 3. Travels across the product image
	 * 4. Creates another loop near the navbar
	 * 5. Lands on Cart button and fades out
	 */
	const path = [
		`M ${startX} ${startY}`,

		// Lower loop
		`C ${startX - lowerLoopWidth} ${startY - 5}`,
		`${startX - lowerLoopWidth} ${startY - 250}`,
		`${startX - 10} ${startY - 250}`,

		`C ${startX + lowerLoopWidth * 0.65} ${startY - 250}`,
		`${startX + lowerLoopWidth * 0.7} ${startY - 25}`,
		`${startX - 15} ${startY - 30}`,

		// Large middle sweep
		`C ${startX - middleSweep} ${startY - 55}`,
		`${targetX + horizontalDirection * middleSweep} ${targetY + 190}`,
		`${targetX + horizontalDirection * 75} ${targetY + 205}`,

		// Upper loop
		`C ${targetX + upperLoopWidth} ${targetY + 150}`,
		`${targetX + upperLoopWidth} ${targetY + 150}`,
		`${targetX + 40} ${targetY + 60}`,

		`C ${targetX - upperLoopWidth * 0.65} ${targetY + 150}`,
		`${targetX - upperLoopWidth * 0.65} ${targetY + 10}`,
		`${targetX + 12} ${targetY + 55}`,

		// Final landing
		`C ${targetX + 35} ${targetY + 38}`,
		`${targetX + 18} ${targetY + 8}`,
		`${targetX} ${targetY}`,
	].join(" ");

	const star = document.createElement("img");

	star.src = options.imageUrl;
	star.alt = "";
	star.setAttribute("aria-hidden", "true");
	star.className = "cart-shooting-star";

	/*
	 * The path uses viewport coordinates from getBoundingClientRect(),
	 * so the animated element also uses fixed positioning.
	 */
	star.style.position = "fixed";
	star.style.left = "0";
	star.style.top = "0";
	star.style.width = "56px";
	star.style.height = "56px";
	star.style.objectFit = "contain";
	star.style.pointerEvents = "none";
	star.style.zIndex = "9999";

	star.style.setProperty(
		"offset-path",
		`path("${path}")`,
	);

	star.style.setProperty(
		"offset-anchor",
		"center",
	);

	star.style.setProperty(
		"offset-rotate",
		"auto",
	);

	document.body.appendChild(star);

	const prefersReducedMotion =
		window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;

	if (prefersReducedMotion) {
		star.remove();
		pulseCartTarget(targetElement);
		return;
	}

	const animation = star.animate(
		[
			{
				offsetDistance: "0%",
				opacity: 0,
				transform: "scale(0.8)",
			},
			{
				offsetDistance: "15%",
				opacity: 1,
				transform: "scale(1.4)",
			},
			{
				offsetDistance: "38%",
				opacity: 1,
				transform: "scale(0.8)",
			},
			{
				offsetDistance: "80%",
				opacity: 1,
				transform: "scale(1.4)",
			},
			{
				offsetDistance: "100%",
				opacity: 0,
				transform: "scale(0.8)",
			},
		],
		{
			duration: options.duration ?? 4000000000000,
			easing: "ease-in-out",
			fill: "forwards",
		},
	);

	animation.addEventListener("finish", () => {
		star.remove();
		pulseCartTarget(targetElement);
	});

	animation.addEventListener("cancel", () => {
		star.remove();
	});
}

function findVisibleCartTarget(): HTMLElement | null {
	const targets = Array.from(
		document.querySelectorAll<HTMLElement>(
			'[data-cart-animation-target="true"]',
		),
	);

	return (
		targets.find((target) => {
			const rect = target.getBoundingClientRect();

			return (
				rect.width > 0 &&
				rect.height > 0 &&
				window.getComputedStyle(target).visibility !==
					"hidden"
			);
		}) ?? null
	);
}

function pulseCartTarget(
	targetElement: HTMLElement,
): void {
	targetElement.animate(
		[
			{
				transform: "scale(1)",
			},
			{
				transform: "scale(1.18)",
			},
			{
				transform: "scale(0.96)",
			},
			{
				transform: "scale(1)",
			},
		],
		{
			duration: 420,
			easing: "ease-out",
		},
	);
}