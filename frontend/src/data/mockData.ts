import { Product, Supplier, Transaction } from "../types";

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Wireless Headphones',
    category: 'Electronics',
    stock: 25,
    price: 99.99,
    supplierId: '1',
    supplierName: 'Tech Solutions Inc'
  },
  {
    id: '2',
    name: 'Office Chair',
    category: 'Furniture',
    stock: 3,
    price: 249.99,
    supplierId: '2',
    supplierName: 'Office Depot'
  },
  {
    id: '3',
    name: 'Laptop Stand',
    category: 'Accessories',
    stock: 15,
    price: 39.99,
    supplierId: '1',
    supplierName: 'Tech Solutions Inc'
  },
  {
    id: '4',
    name: 'Bluetooth Speaker',
    category: 'Electronics',
    stock: 2,
    price: 79.99,
    supplierId: '3',
    supplierName: 'Audio World'
  },
  {
    id: '5',
    name: 'Desk Lamp',
    category: 'Furniture',
    stock: 8,
    price: 45.99,
    supplierId: '2',
    supplierName: 'Office Depot'
  }
];

export const mockSuppliers: Supplier[] = [
  {
    id: '1',
    name: 'Tech Solutions Inc',
    contact: 'contact@techsolutions.com',
    productIds: ['1', '3']
  },
  {
    id: '2',
    name: 'Office Depot',
    contact: '+1-555-0123',
    productIds: ['2', '5']
  },
  {
    id: '3',
    name: 'Audio World',
    contact: 'sales@audioworld.com',
    productIds: ['4']
  }
];

export const mockTransactions: Transaction[] = [
  {
    id: '1',
    date: '2024-01-15',
    productId: '1',
    productName: 'Wireless Headphones',
    quantity: 5,
    type: 'sale',
    totalValue: 499.95
  },
  {
    id: '2',
    date: '2024-01-14',
    productId: '2',
    productName: 'Office Chair',
    quantity: 10,
    type: 'purchase',
    totalValue: 2499.90
  },
  {
    id: '3',
    date: '2024-01-13',
    productId: '3',
    productName: 'Laptop Stand',
    quantity: 3,
    type: 'sale',
    totalValue: 119.97
  },
  {
    id: '4',
    date: '2024-01-12',
    productId: '4',
    productName: 'Bluetooth Speaker',
    quantity: 2,
    type: 'sale',
    totalValue: 159.98
  }
];

export const categories = [
  'Electronics',
  'Furniture', 
  'Accessories',
  'Office Supplies',
  'Hardware'
];
