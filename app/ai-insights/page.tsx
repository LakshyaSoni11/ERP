"use client"

import { MainLayout } from "@/components/layout/main-layout"
import { ReorderSuggestions } from "@/components/ai/reorder-suggestions"
import { BusinessInsights } from "@/components/ai/business-insights"
import { Brain } from "lucide-react"

export default function AIInsightsPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Brain className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Insights</h1>
            <p className="text-muted-foreground">
              AI-powered recommendations and business intelligence for your inventory
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <ReorderSuggestions />
          <BusinessInsights />
        </div>
      </div>
    </MainLayout>
  )
}
