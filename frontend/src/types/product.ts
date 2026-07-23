export type DepartmentType =
  | "Miscellaneous"
  | "Beauty And Personal Care"
  | "Electronics"
  | "Grocery And Pantry"
  | "Home And Furniture"
  | "Home Decor"
  | "Kitchen And Dining"
  | "Men's Clothing"
  | "Men's Footwear"
  | "Watches And Accessories";

export interface ProductView {
  _id?: string;
  id?: string;
  name: string;
  description: string;
  price: number;
  listingImageURL?: string;
  department: DepartmentType | string;
  createdAt: string;
  updatedAt: string;
}
