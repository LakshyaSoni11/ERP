"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { generateReorderSuggestions, type ReorderSuggestion } from "@/lib/ai"
import { getProducts, getTransactions } from "@/lib/api"
import { Loader2, Brain, AlertTriangle, TrendingUp, Package, RefreshCw } from "lucide-react"

export function ReorderSuggestions() {
  const [suggestions, setSuggestions] = useState<ReorderSuggestion[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchSuggestions = async () => {
    try {
      setLoading(true)
      setError(null)

      const [products, transactions] = await Promise.all([getProducts(), getTransactions()])

      const reorderSuggestions = await generateReorderSuggestions(products, transactions)
      setSuggestions(reorderSuggestions)
    } catch (err) {
      setError("Failed to generate AI suggestions")
      console.error("AI suggestions error:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSuggestions()
  }, [])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
        return "outline"
      default:
        return "outline"
    }
  }

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high":
        return <AlertTriangle className="h-4 w-4" />
      case "medium":
        return <TrendingUp className="h-4 w-4" />
      case "low":
        return <Package className="h-4 w-4" />
      default:
        return <Package className="h-4 w-4" />
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <CardTitle>AI Reorder Suggestions</CardTitle>
          </div>
          <Button variant="outline" size="sm" onClick={fetchSuggestions} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Analyzing inventory data...</p>
            </div>
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : suggestions.length === 0 ? (
          <div className="text-center py-8">
            <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No reorder suggestions</h3>
            <p className="text-muted-foreground">
              Your inventory levels look good! AI will suggest reorders when stock levels are low.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {suggestions
              .sort((a, b) => {
                const priorityOrder = { high: 3, medium: 2, low: 1 }
                return priorityOrder[b.priority] - priorityOrder[a.priority]
              })
              .map((suggestion) => (
                <div key={suggestion.productId} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        {getPriorityIcon(suggestion.priority)}
                        <h4 className="font-semibold">{suggestion.productName}</h4>
                      </div>
                      <Badge variant={getPriorityColor(suggestion.priority) as any}>
                        {suggestion.priority.toUpperCase()} PRIORITY
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Current Stock</p>
                      <p className="font-medium">{suggestion.currentStock} units</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Suggested Reorder</p>
                      <p className="font-medium text-primary">{suggestion.suggestedReorderQuantity} units</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Days Until Stockout</p>
                      <p className="font-medium">
                        {suggestion.estimatedDaysUntilStockout === Number.POSITIVE_INFINITY
                          ? "N/A"
                          : `${Math.round(suggestion.estimatedDaysUntilStockout)} days`}
                      </p>
                    </div>
                    <div className="md:col-span-1 col-span-2">
                      <p className="text-muted-foreground">AI Reasoning</p>
                      <p className="text-sm">{suggestion.reasoning}</p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
