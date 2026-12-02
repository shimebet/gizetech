export type ProductCategory =
  | 'Electronics'
  | 'Computers'
  | 'Fashion'
  | 'Home & Living'
  | 'Accessories';

export type ProductAvailability =
  | 'Available'
  | 'Out of Stock'
  | 'Coming Soon';

export type MarketplaceProduct = {
  id: number;
  name: string;
  category: ProductCategory;
  price: number;
  description: string;
  features: string[];
  availability: ProductAvailability;
  seller: string;
  featured: boolean;
  icon: string;
};