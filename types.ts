
export type TransactionType = 'COMPRA' | 'VENDA';

export interface Product {
  id: string;
  name: string;
  sku: string;
  priceBuy: number;
  priceSell: number;
  stock: number;
  minStock: number;
  category: string;
}

export interface Transaction {
  id: string;
  productId: string;
  productName: string;
  type: TransactionType;
  quantity: number;
  price: number;
  total: number;
  date: string;
}

export interface AppState {
  products: Product[];
  transactions: Transaction[];
  isAuthenticated: boolean;
  isPasswordSet: boolean;
}
