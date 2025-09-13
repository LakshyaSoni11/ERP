"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { generateBusinessInsights, type AIInsight } from "@/lib/ai"
import { getProducts, getTransactions } from "@/lib/api"
import { Loader2, Lightbulb, TrendingUp, AlertTriangle, Target, RefreshCw } from "lucide-react"

export function BusinessInsights() {
  const [insights, setInsights] = useState<AIInsight[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchInsights = async () => {
    try {
      setLoading(true)
      setError(null)

      const [products, transactions] = await Promise.all([getProducts(), getTransactions()])

      const businessInsights = await generateBusinessInsights(products, transactions)
      setInsights(businessInsights)
    } catch (err) {
      setError("Failed to generate business insights")
      console.error("Business insights error:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInsights()
  }, [])

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "reorder":
        return <AlertTriangle className="h-5 w-5" />
      case "trend":
        return <TrendingUp className="h-5 w-5" />
      case "optimization":
        return <Target className="h-5 w-5" />
      default:
        return <Lightbulb className="h-5 w-5" />
    }
  }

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

  const getInsightColor = (type: string) => {
    switch (type) {
      case "reorder":
        return "text-red-600"
      case "trend":
        return "text-blue-600"
      case "optimization":
        return "text-green-600"
      default:
        return "text-primary"
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            <CardTitle>AI Business Insights</CardTitle>
          </div>
          <Button variant="outline" size="sm" onClick={fetchInsights} disabled={loading}>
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
              <p className="text-muted-foreground">Analyzing business data...</p>
            </div>
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : insights.length === 0 ? (
          <div className="text-center py-8">
            <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No insights available</h3>
            <p className="text-muted-foreground">
              Add more products and transactions to get AI-powered business insights.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {insights
              .sort((a, b) => {
                const priorityOrder = { high: 3, medium: 2, low: 1 }
                return priorityOrder[b.priority] - priorityOrder[a.priority]
              })
              .map((insight, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`${getInsightColor(insight.type)}`}>{getInsightIcon(insight.type)}</div>
                      <div>
                        <h4 className="font-semibold">{insight.title}</h4>
                        <p className="text-sm text-muted-foreground capitalize">{insight.type} insight</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getPriorityColor(insight.priority) as any}>
                        {insight.priority.toUpperCase()}
                      </Badge>
                      {insight.actionable && (
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          ACTIONABLE
                        </Badge>
                      )}
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed">{insight.description}</p>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
