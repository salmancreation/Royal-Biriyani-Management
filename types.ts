
export type OrderStatus = 'pending' | 'preparing' | 'on_the_way' | 'delivered';

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'kacchi' | 'tehari' | 'sides' | 'drinks' | 'desserts';
  image: string;
  popular?: boolean;
  salesCount?: number;
}

export interface CartItem extends FoodItem {
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  userName?: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  createdAt: number;
  address: string;
  paymentMethod: 'cash' | 'card' | 'mfs';
  rating?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: 'customer' | 'admin';
}

export interface AppState {
  user: User | null;
  cart: CartItem[];
  orders: Order[];
  isAuthModalOpen: boolean;
  isCartOpen: boolean;
  searchQuery: string;
  view: 'customer' | 'admin';
}
