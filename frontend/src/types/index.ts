export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
}

export interface Product {
  _id?: string; // MongoDB id
  id?: string; // legacy/mock id
  name: string;
  category: string;
  quantity?: number; // backend field
  stock?: number; // legacy/mock field
  price: number;
  supplier?: { name?: string };
  supplierId?: string;
  supplierName?: string;
}

export interface Supplier {
  _id?: string; // MongoDB id
  id?: string; // legacy/mock id
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  productIds?: string[];
}

export interface Transaction {
  id: string;
  date: string;
  productId: string;
  productName: string;
  quantity: number;
  type: "sale" | "purchase";
  totalValue: number;
}

export interface DashboardStats {
  totalProducts: number;
  totalSuppliers: number;
  totalTransactions: number;
  lowStockProducts: Product[];
}
