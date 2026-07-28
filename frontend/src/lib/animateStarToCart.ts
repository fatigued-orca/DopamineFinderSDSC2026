type AnimateStarToCartOptions = {
	imageUrl: string;
	duration?: number;
};

type StarPathCoordinates = {
	startX: number;
	startY: number;
	targetX: number;
	targetY: number;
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

	const path = buildStarPath({ startX, startY, targetX, targetY });

	const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	if (prefersReducedMotion) {
		pulseCartTarget(targetElement);
		return;
	}

	const pathLength = getPathLength(path);
	const duration = options.duration ?? clamp(pathLength * 3.5, 1700, 2600);

	//creates the shooting star trail through 18 dots for fluid movement
	const trailSegmentCount = 18;
	const trailSegments: HTMLDivElement[] = [];

	//trail style
	for (let index = 0; index < trailSegmentCount; index++) {
		const segment = document.createElement("div");
		const progress = index / Math.max(1, trailSegmentCount - 1);

		const segmentWidth = 28 - progress * 18;
		const segmentHeight = 12 - progress * 7;

		segment.className = "cart-star-trail-segment";

		segment.style.position = "fixed";
		segment.style.left = "0";
		segment.style.top = "0";
		segment.style.width = `${segmentWidth}px`;
		segment.style.height = `${segmentHeight}px`;
		segment.style.pointerEvents = "none";
		segment.style.zIndex = "9998";
		segment.style.borderRadius = "999px";
		segment.style.background = "rgba(255, 212, 156, 0.9)";
		segment.style.boxShadow = "0 0 12px rgba(255, 225, 80, 0.8)";
		segment.style.filter = `blur(${1 + progress * 2}px)`;

		segment.style.setProperty("offset-path", `path("${path}")`);
		segment.style.setProperty("offset-anchor", "center");
		segment.style.setProperty("offset-rotate", "auto");

		document.body.appendChild(segment);
		trailSegments.push(segment);
	}

	//style for the shooting star
	const star = document.createElement("img");

	star.src = options.imageUrl;
	star.alt = "";
	star.setAttribute("aria-hidden", "true");
	star.className = "cart-shooting-star";

	star.style.position = "fixed";
	star.style.left = "0";
	star.style.top = "0";
	star.style.width = "56px";
	star.style.height = "56px";
	star.style.objectFit = "contain";
	star.style.pointerEvents = "none";
	star.style.zIndex = "9999";

	star.style.setProperty("offset-path", `path("${path}")`);
	star.style.setProperty("offset-anchor", "center");
	star.style.setProperty("offset-rotate", "auto");

	document.body.appendChild(star);

	const starAnimation = star.animate(
		[
			{
				offsetDistance: "0%",
				offset: 0,
				opacity: 0,
				transform: "scale(0.85)",
			},
			{
				offsetDistance: "3%",
				offset: 0.05,
				opacity: 1,
				transform: "scale(1)",
			},
			{
				offsetDistance: "94%",
				offset: 0.9,
				opacity: 1,
				transform: "scale(1)",
			},
			{
				offsetDistance: "100%",
				offset: 1,
				opacity: 0,
				transform: "scale(0.75)",
			},
		],
		{
			duration,
			easing: "ease-in-out",
			fill: "forwards",
		},
	);


	const trailAnimations = trailSegments.map((segment, index) => {
		const segmentProgress = index / Math.max(1, trailSegments.length - 1);
		const visibleOpacity = 0.9 * (1 - segmentProgress * 0.75);

		return segment.animate(
			[
				{
					offsetDistance: "0%",
					offset: 0,
					opacity: 0,
					transform: "scale(0.4)",
				},
				{
					offsetDistance: "3%",
					offset: 0.05,
					opacity: visibleOpacity,
					transform: "scale(1)",
				},
				{
					offsetDistance: "94%",
					offset: 0.9,
					opacity: visibleOpacity,
					transform: "scale(1)",
				},
				{
					offsetDistance: "100%",
					offset: 1,
					opacity: 0,
					transform: "scale(0.4)",
				},
			],
			{
				duration,
				easing: "ease-in-out",
				delay: (index + 1) * 20,
				fill: "both",
			},
		);
	});

	let hasRemovedElements = false;

	const removeAnimationElements = (): void => {
		if (hasRemovedElements) {
			return;
		}

		hasRemovedElements = true;

		starAnimation.cancel();
		star.remove();

		trailAnimations.forEach((trailAnimation) => {trailAnimation.cancel();});
		trailSegments.forEach((segment) => {segment.remove();});
	};

	starAnimation.addEventListener("finish", () => {
		removeAnimationElements();
		pulseCartTarget(targetElement);
	});

	starAnimation.addEventListener("cancel", () => {
		removeAnimationElements();
	});
}

function buildStarPath({ startX, startY, targetX, targetY }: StarPathCoordinates): string {
	const viewportWidth = window.innerWidth;
	const viewportHeight = window.innerHeight;
	const travelHeight = Math.max(220, startY - targetY);


	const loopRadiusX = clamp(Math.min(travelHeight * 0.23, viewportWidth * 0.12, viewportHeight * 0.19), 70, 145,);
	const loopRadiusY = clamp(loopRadiusX * 0.72, 55, 105);


	const maximumLoopOffset = Math.min(95, viewportWidth * 0.09);
	const loopRightX = startX + clamp(travelHeight * 0.13, 40, maximumLoopOffset);

	const loopCenterX = loopRightX - loopRadiusX;
	const loopCenterY = startY - travelHeight * 0.48;
	const loopLeftX = loopCenterX - loopRadiusX;
	const loopTopY = loopCenterY - loopRadiusY;
	const loopBottomY = loopCenterY + loopRadiusY;

	//bezier constant
	const kappa = 0.5522847498;


	const distanceToTargetX = Math.abs(loopRightX - targetX);
	const distanceToTargetY = Math.abs(loopCenterY - targetY);


	const exitControlX = loopRightX;
	const exitControlDistance = Math.max(loopRadiusY * 2.1, distanceToTargetY * 0.75);
	const exitControlY = loopCenterY - clamp(exitControlDistance, 120, 260);


	const targetControlX = targetX + clamp(distanceToTargetX * 0.62, 110, 260);
	const targetControlY = targetY + clamp(travelHeight * 0.1, 35, 80);

	const pathParts = [
		`M ${startX} ${startY}`,

		//Add to Cart button -> loop entrance.
		[
			"C",
			startX + loopRadiusX * 0.15,
			startY - travelHeight * 0.08,
			loopRightX,
			loopCenterY + loopRadiusY * 1.05,
			loopRightX,
			loopCenterY,
		].join(" "),

		//Loop right -> top
		[
			"C",
			loopRightX,
			loopCenterY - kappa * loopRadiusY,
			loopCenterX + kappa * loopRadiusX,
			loopTopY,
			loopCenterX,
			loopTopY,
		].join(" "),

		//Loop top -> left
		[
			"C",
			loopCenterX - kappa * loopRadiusX,
			loopTopY,
			loopLeftX,
			loopCenterY - kappa * loopRadiusY,
			loopLeftX,
			loopCenterY,
		].join(" "),

		//loop left -> bottom
		[
			"C",
			loopLeftX,
			loopCenterY + kappa * loopRadiusY,
			loopCenterX - kappa * loopRadiusX,
			loopBottomY,
			loopCenterX,
			loopBottomY,
		].join(" "),

		//loop bottom -> right
		[
			"C",
			loopCenterX + kappa * loopRadiusX,
			loopBottomY,
			loopRightX,
			loopCenterY + kappa * loopRadiusY,
			loopRightX,
			loopCenterY,
		].join(" "),

		//loop to navbar
		[
			"C",
			exitControlX,
			exitControlY,
			targetControlX,
			targetControlY,
			targetX,
			targetY,
		].join(" "),
	];

	return pathParts.join(" ");
}

function getPathLength(pathData: string): number {
	const svgNamespace = "http://www.w3.org/2000/svg";
	const pathElement = document.createElementNS(svgNamespace, "path");

	pathElement.setAttribute("d", pathData);

	return pathElement.getTotalLength();
}

function clamp(value: number, minimum: number, maximum: number): number {
	return Math.min(maximum, Math.max(minimum, value));
}

function findVisibleCartTarget(): HTMLElement | null {
	const targets = Array.from(
		document.querySelectorAll<HTMLElement>('[data-cart-animation-target="true"]'),
	);

	return (
		targets.find((target) => {
			const rect = target.getBoundingClientRect();
			const style = window.getComputedStyle(target);

			return (
				rect.width > 0 &&
				rect.height > 0 &&
				style.display !== "none" &&
				style.visibility !== "hidden" &&
				style.opacity !== "0"
			);
		}) ?? null
	);
}

function pulseCartTarget(targetElement: HTMLElement): void {
	targetElement.animate(
		[
			{ transform: "scale(1)" },
			{ transform: "scale(1.18)" },
			{ transform: "scale(0.96)" },
			{ transform: "scale(1)" },
		],
		{
			duration: 420,
			easing: "ease-out",
		},
	);
}