export interface CartItemView {
  productId: string;
  name: string;
  price: number;
  listingImageURL?: string;
  quantity: number;
  lineTotal: number;
  addedAt: string;
  updatedAt: string;
}

export interface CartView {
  id: string;
  userId: string;
  items: CartItemView[];
  itemCount: number;
  subtotal: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartActionView {
  message: string;
  cart: CartView;
}
