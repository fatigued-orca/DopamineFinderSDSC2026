export interface ProductInput {
    name: string;
    description: string;
    price: number;
    listingImageURL?: string;
}

export interface ProductResponse {
    id: string;
    name: string;
    description: string;
    price: number;
    listingImageURL?: string;
    createdAt: Date;
    updatedAt: Date;
}