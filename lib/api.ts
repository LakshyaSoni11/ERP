import Transactions from "@/frontend/src/pages/Transactions"

export interface Product {
  _id: string
  name: string
  category: string
  quantity: number
  price: number
  supplier?: {
    _id: string
    name: string
  }
  createdAt: string
}

export interface Supplier {
  _id: string
  name: string
  contactName?: string
  email?: string
  phone?: string
  address?: string
  createdAt: string
}

export interface Transaction {
  _id: string
  product: {
    _id: string
    name: string
    price: number
  }
  type: "sale" | "purchase"
  quantity: number
  createdAt: string
}

export interface DashboardStats {
  totalProducts: number
  totalValue: number
  lowStockCount: number
  recentTransactions: Transaction[]
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api"

async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`)
  }

  return response.json()
}

// Dashboard API
// Dashboard API
export async function getDashboardStats(): Promise<DashboardStats> {
  const [productsResponse, totalValueResponse, lowStockResponse, transactions] = await Promise.all([
    apiRequest<{ products: Product[]; pagination: any }>("/products"),
    apiRequest<{ status: string; data: number }>("/reports/total-value"),
    apiRequest<{ status: string; data: Product[] }>("/reports/low-stock"),
    apiRequest<Transaction[]>("/transactions"),  // Assuming array returned directly
  ]);

  return {
    totalProducts: productsResponse.products.length,
    totalValue: totalValueResponse.data,
    lowStockCount: lowStockResponse.data.length,
    recentTransactions: transactions.slice(0, 5),  // transactions is an array directly
  };
}
console.log("transaction data is ",Transactions)


// Products API
export async function getProducts(): Promise<Product[]> {
  const response = await apiRequest<{ products: Product[]; pagination: any }>("/products");
  return response.products;
}



export async function createProduct(product: Omit<Product, "_id" | "createdAt">): Promise<Product> {
  return apiRequest<Product>("/products", {
    method: "POST",
    body: JSON.stringify(product),
  })
}

export async function updateProduct(id: string, product: Partial<Product>): Promise<Product> {
  return apiRequest<Product>(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(product),
  })
}

export async function deleteProduct(id: string): Promise<void> {
  await apiRequest(`/products/${id}`, {
    method: "DELETE",
  })
}

// Suppliers API
export async function getSuppliers(): Promise<Supplier[]> {
  return apiRequest<Supplier[]>("/suppliers")
}

export async function createSupplier(supplier: Omit<Supplier, "_id" | "createdAt">): Promise<Supplier> {
  return apiRequest<Supplier>("/suppliers", {
    method: "POST",
    body: JSON.stringify(supplier),
  })
}

export async function updateSupplier(id: string, supplier: Partial<Supplier>): Promise<Supplier> {
  return apiRequest<Supplier>(`/suppliers/${id}`, {
    method: "PUT",
    body: JSON.stringify(supplier),
  })
}

export async function deleteSupplier(id: string): Promise<void> {
  await apiRequest(`/suppliers/${id}`, {
    method: "DELETE",
  })
}

// Transactions API
export async function getTransactions(): Promise<Transaction[]> {
  return apiRequest<Transaction[]>("/transactions")
}

export async function createTransaction(transaction: {
  product: string
  type: "sale" | "purchase"
  quantity: number
}): Promise<Transaction> {
  return apiRequest<Transaction>("/transactions", {
    method: "POST",
    body: JSON.stringify(transaction),
  })
}
