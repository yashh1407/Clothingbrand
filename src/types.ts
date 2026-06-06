export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  gallery?: string[];
  category: string;
  rating: number;
  reviewsCount: number;
  colors: string[]; // e.g. ["#ffffff", "#1a1a1a"]
  colorNames?: string[]; // e.g. ["White", "Onyx"]
  sizes: string[]; // e.g. ["S", "M", "L", "XL"]
  description: string;
  isNew?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  stock: number;
  sku: string;
  brand: string;
}

export interface CartItem {
  id: string; // unique for SKU combinations: productId-color-size
  product: Product;
  quantity: number;
  selectedColor: string;
  selectedSize: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  color: string;
  size: string;
}

export interface Order {
  id: string;
  date: string; // e.g. "2 mins ago" or ISO
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
  amount: number;
  items: OrderItem[];
  email: string;
  phone?: string;
}

export interface User {
  email: string;
  isAdmin: boolean;
  isLoggedIn: boolean;
}

export type ScreenType =
  | 'home'
  | 'shop'
  | 'product-detail'
  | 'cart'
  | 'checkout'
  | 'auth'
  | 'admin-dashboard'
  | 'add-product';
