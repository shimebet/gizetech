import type {
  MarketplaceProduct,
  ProductCategory
} from './marketplace.types';

export const marketplaceCategories:
  Array<'All' | ProductCategory> = [
    'All',
    'Electronics',
    'Computers',
    'Fashion',
    'Home & Living',
    'Accessories'
  ];

// Demonstration listings only.
// Prices and sellers are fictional sample data.
// No products can be purchased through this module.

export const marketplaceProducts: MarketplaceProduct[] = [
  {
    id: 1,
    name: 'Smartphone Pro X',
    category: 'Electronics',
    price: 28500,
    description:
      'A sample smartphone listing for marketplace demonstration.',
    features: [
      'Large display',
      'High-capacity battery',
      'Modern camera system'
    ],
    availability: 'Available',
    seller: 'Demo Electronics Store',
    featured: true,
    icon: 'phone'
  },
  {
    id: 2,
    name: 'Business Laptop 14',
    category: 'Computers',
    price: 64500,
    description:
      'A demonstration laptop for office and learning use.',
    features: [
      '14-inch display',
      'Solid-state storage',
      'Portable design'
    ],
    availability: 'Available',
    seller: 'Demo Computer Shop',
    featured: true,
    icon: 'laptop'
  },
  {
    id: 3,
    name: 'Wireless Headphones',
    category: 'Accessories',
    price: 4200,
    description:
      'Sample wireless headphones for everyday listening.',
    features: [
      'Wireless connectivity',
      'Comfortable ear cushions',
      'Rechargeable battery'
    ],
    availability: 'Available',
    seller: 'Demo Accessories Store',
    featured: false,
    icon: 'headphones'
  },
  {
    id: 4,
    name: 'Casual Everyday Jacket',
    category: 'Fashion',
    price: 3500,
    description:
      'A sample casual jacket product listing.',
    features: [
      'Comfortable fit',
      'Everyday style',
      'Lightweight material'
    ],
    availability: 'Coming Soon',
    seller: 'Demo Fashion Boutique',
    featured: false,
    icon: 'fashion'
  },
  {
    id: 5,
    name: 'Modern Desk Lamp',
    category: 'Home & Living',
    price: 1900,
    description:
      'A sample desk lamp for home and office spaces.',
    features: [
      'Compact design',
      'Adjustable light direction',
      'Suitable for workspaces'
    ],
    availability: 'Available',
    seller: 'Demo Home Store',
    featured: false,
    icon: 'home'
  },
  {
    id: 6,
    name: 'Portable Bluetooth Speaker',
    category: 'Electronics',
    price: 5600,
    description:
      'A sample portable speaker listing.',
    features: [
      'Portable form factor',
      'Wireless audio',
      'Rechargeable battery'
    ],
    availability: 'Out of Stock',
    seller: 'Demo Electronics Store',
    featured: true,
    icon: 'speaker'
  },
  {
    id: 7,
    name: 'Office Keyboard and Mouse',
    category: 'Computers',
    price: 2800,
    description:
      'A sample computer accessories bundle.',
    features: [
      'Full-size keyboard',
      'Optical mouse',
      'Office-friendly design'
    ],
    availability: 'Available',
    seller: 'Demo Computer Shop',
    featured: false,
    icon: 'keyboard'
  },
  {
    id: 8,
    name: 'Travel Backpack',
    category: 'Fashion',
    price: 2400,
    description:
      'A sample everyday backpack for travel and work.',
    features: [
      'Multiple compartments',
      'Comfortable straps',
      'Lightweight design'
    ],
    availability: 'Available',
    seller: 'Demo Fashion Boutique',
    featured: false,
    icon: 'bag'
  }
];

export function formatPrice(price: number): string {
  return `ETB ${price.toLocaleString('en-US')}`;
}