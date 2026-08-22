import type { DepartmentType, Product } from "../types/product";
import type { WishlistItemView } from "../types/wishlist";

// WishlistItemView only stores a productId reference — display fields are
// resolved live from the real Product on the backend. This adapts that
// shape into the Product shape ProductCard expects, for both WishlistPage
// and PublicWishlistPage.
export function productFromWishlistItem(item: WishlistItemView): Product {
  return {
    id: item.productId,
    name: item.productName ?? "Product no longer available",
    description: item.productDescription ?? "",
    price: item.productPrice ?? 0,
    imageUrl: item.productImageURL,
    department: (item.productDepartment ?? "") as DepartmentType,
  };
}
