"use client"

import useSWR from "swr"
import type { Product, Supplier, Transaction, DashboardStats } from "@/lib/api"
import type { ReorderSuggestion, AIInsight } from "@/lib/ai"

const fetcher = async (url: string) => {
  const response = await fetch(url, {
    credentials: "include",
  })

  if (!response.ok) {
    throw new Error("Failed to fetch data")
  }

  return response.json()
}

export function useProducts() {
  const { data, error, mutate } = useSWR<Product[]>("/api/products", fetcher)

  return {
    products: data || [],
    loading: !error && !data,
    error,
    refresh: mutate,
  }
}

export function useSuppliers() {
  const { data, error, mutate } = useSWR<Supplier[]>("/api/suppliers", fetcher)

  return {
    suppliers: data || [],
    loading: !error && !data,
    error,
    refresh: mutate,
  }
}

export function useTransactions() {
  const { data, error, mutate } = useSWR<Transaction[]>("/api/transactions", fetcher)

  return {
    transactions: data || [],
    loading: !error && !data,
    error,
    refresh: mutate,
  }
}

export function useDashboardStats() {
  const { data, error, mutate } = useSWR<DashboardStats>("/api/dashboard/stats", async () => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api"

    const [products, totalValueResponse, lowStockResponse, transactions] = await Promise.all([
      fetch(`${API_BASE}/products`, { credentials: "include" }).then((r) => r.json()),
      fetch(`${API_BASE}/reports/total-value`, { credentials: "include" }).then((r) => r.json()),
      fetch(`${API_BASE}/reports/low-stock`, { credentials: "include" }).then((r) => r.json()),
      fetch(`${API_BASE}/transactions`, { credentials: "include" }).then((r) => r.json()),
    ])

    return {
      totalProducts: products.length,
      totalValue: totalValueResponse.data,
      lowStockCount: lowStockResponse.data.length,
      recentTransactions: transactions.slice(0, 5),
    }
  })

  return {
    stats: data,
    loading: !error && !data,
    error,
    refresh: mutate,
  }
}

export function useReorderSuggestions() {
  const { data, error, mutate } = useSWR<{ suggestions: ReorderSuggestion[] }>("/api/ai/reorder-suggestions", fetcher, {
    refreshInterval: 0, // Don't auto-refresh AI suggestions
    revalidateOnFocus: false,
  })

  return {
    suggestions: data?.suggestions || [],
    loading: !error && !data,
    error,
    refresh: mutate,
  }
}

export function useBusinessInsights() {
  const { data, error, mutate } = useSWR<{ insights: AIInsight[] }>("/api/ai/business-insights", fetcher, {
    refreshInterval: 0, // Don't auto-refresh AI insights
    revalidateOnFocus: false,
  })

  return {
    insights: data?.insights || [],
    loading: !error && !data,
    error,
    refresh: mutate,
  }
}
