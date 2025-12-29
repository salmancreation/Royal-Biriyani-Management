
import { Order, User } from '../types';

const STORAGE_KEYS = {
  USERS: 'kk_users',
  ORDERS: 'kk_orders',
  CURRENT_USER: 'kk_current_user',
};

export const db = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
  saveUser: (user: User) => {
    const users = db.getUsers();
    users.push(user);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },
  updateUser: (updatedUser: User) => {
    const users = db.getUsers();
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
      users[index] = updatedUser;
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      // Also update current session if it's the same user
      const current = db.getCurrentUser();
      if (current && current.id === updatedUser.id) {
        db.setCurrentUser(updatedUser);
      }
    }
  },
  setCurrentUser: (user: User | null) => {
    if (user) localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },
  getCurrentUser: (): User | null => {
    const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
  },
  getOrders: (userId: string): Order[] => {
    const allOrders: Order[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
    return allOrders.filter(o => o.userId === userId);
  },
  getAllOrders: (): Order[] => {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
  },
  saveOrder: (order: Order) => {
    const allOrders: Order[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
    allOrders.push(order);
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(allOrders));
  },
  updateOrder: (updatedOrder: Order) => {
    const allOrders: Order[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
    const index = allOrders.findIndex(o => o.id === updatedOrder.id);
    if (index !== -1) {
      allOrders[index] = updatedOrder;
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(allOrders));
    }
  }
};
