"use client"

import { useEffect, useState } from "react"
import { MainLayout } from "@/components/layout/main-layout"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { InventoryChart } from "@/components/dashboard/inventory-chart"
import { ReorderSuggestions } from "@/components/ai/reorder-suggestions"
import { BusinessInsights } from "@/components/ai/business-insights"
import { getDashboardStats, getProducts, type DashboardStats, type Product } from "@/lib/api"
import { Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [dashboardStats, productsData] = await Promise.all([getDashboardStats(), getProducts()])
      setStats(dashboardStats)
      setProducts(productsData)
    } catch (err) {
      setError("Failed to load dashboard data")
      console.error("Dashboard error:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (error) {
    return (
      <MainLayout>
        <Alert variant="destructive">
          <AlertDescription className="flex items-center justify-between">
            {error}
            <Button variant="outline" size="sm" onClick={fetchData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">Overview of your inventory and business metrics with AI insights</p>
          </div>
          <Button variant="outline" onClick={fetchData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {stats && (
          <StatsCards
            totalProducts={stats.totalProducts}
            totalValue={stats.totalValue}
            lowStockCount={stats.lowStockCount}
            recentTransactionsCount={stats.recentTransactions.length}
          />
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <ReorderSuggestions />
          <BusinessInsights />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {stats && <RecentTransactions transactions={stats.recentTransactions} />}
          <InventoryChart products={products} />
        </div>
      </div>
    </MainLayout>
  )
}
