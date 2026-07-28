export interface Review {
	id: string;
	productId: string;
	user: {
		id: string;
		name: string;
	};
	rating: number;
	content: string;
	createdAt: string;
}