import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import type { Product, Transaction } from "./api"

export interface ReorderSuggestion {
  productId: string
  productName: string
  currentStock: number
  suggestedReorderQuantity: number
  reasoning: string
  priority: "high" | "medium" | "low"
  estimatedDaysUntilStockout: number
}

export interface AIInsight {
  type: "reorder" | "trend" | "optimization"
  title: string
  description: string
  actionable: boolean
  priority: "high" | "medium" | "low"
}

export async function generateReorderSuggestions(
  products: Product[],
  transactions: Transaction[],
): Promise<ReorderSuggestion[]> {
  try {
    // Filter products that might need reordering (low stock or high sales velocity)
    console.log("Product is ",products)
    const lowStockProducts = products.filter((p) => p.quantity < 20)

    if (lowStockProducts.length === 0) {
      return []
    }

    // Calculate sales velocity for each product
    console.log("low stack Product is ",lowStockProducts )
    const productSalesData = lowStockProducts.map((product) => {
      const productTransactions = transactions.filter((t) => t.product._id === product._id && t.type === "sale")

      const last30DaysTransactions = productTransactions.filter(
        (t) => new Date(t.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      )

      const totalSold = last30DaysTransactions.reduce((sum, t) => sum + t.quantity, 0)
      const averageDailySales = totalSold / 30

      return {
        product,
        totalSold,
        averageDailySales,
        daysUntilStockout: averageDailySales > 0 ? product.quantity / averageDailySales : Number.POSITIVE_INFINITY,
      }
    })

    const prompt = `
You are an AI inventory management assistant. Analyze the following product data and provide reorder suggestions.

Products needing analysis:
${productSalesData
  .map(
    (item) => `
- ${item.product.name}:
  * Current stock: ${item.product.quantity}
  * Category: ${item.product.category}
  * Price: $${item.product.price}
  * Total sold (last 30 days): ${item.totalSold}
  * Average daily sales: ${item.averageDailySales.toFixed(2)}
  * Days until stockout: ${item.daysUntilStockout === Number.POSITIVE_INFINITY ? "N/A (no recent sales)" : item.daysUntilStockout.toFixed(1)}
`,
  )
  .join("")}

For each product, provide:
1. Suggested reorder quantity (consider lead time, storage costs, and sales velocity)
2. Priority level (high/medium/low)
3. Brief reasoning (1-2 sentences)
4. Estimated days until stockout

Format your response as JSON array with this structure:
[
  {
    "productName": "Product Name",
    "suggestedReorderQuantity": 50,
    "priority": "high",
    "reasoning": "Brief explanation",
    "estimatedDaysUntilStockout": 7
  }
]

Consider these factors:
- High priority: Stock will run out in <7 days or high sales velocity
- Medium priority: Stock will run out in 7-14 days
- Low priority: Stock will run out in >14 days or low sales velocity
- Suggest reorder quantities that cover 30-60 days of demand
- For products with no recent sales, suggest minimal reorder quantities
`

    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      prompt,
      temperature: 0.3,
    })

    // Parse AI response
    const aiSuggestions = JSON.parse(text.trim())

    // Map AI suggestions to our format
    const suggestions: ReorderSuggestion[] = aiSuggestions
      .map((suggestion: any) => {
        const productData = productSalesData.find((item) => item.product.name === suggestion.productName)

        if (!productData) return null

        return {
          productId: productData.product._id,
          productName: suggestion.productName,
          currentStock: productData.product.quantity,
          suggestedReorderQuantity: suggestion.suggestedReorderQuantity,
          reasoning: suggestion.reasoning,
          priority: suggestion.priority,
          estimatedDaysUntilStockout: suggestion.estimatedDaysUntilStockout,
        }
      })
      .filter(Boolean)

    return suggestions
  } catch (error) {
    console.error("Error generating reorder suggestions:", error)
    return []
  }
}

export async function generateBusinessInsights(products: Product[], transactions: Transaction[]): Promise<AIInsight[]> {
  try {
    // Calculate basic metrics
    const totalProducts = products.length
    const totalValue = products.reduce((sum, p) => sum + p.quantity * p.price, 0)
    const lowStockCount = products.filter((p) => p.quantity < 10).length

    const salesTransactions = transactions.filter((t) => t.type === "sale")
    const purchaseTransactions = transactions.filter((t) => t.type === "purchase")

    const totalSales = salesTransactions.reduce((sum, t) => sum + t.quantity * t.product.price, 0)
    const totalPurchases = purchaseTransactions.reduce((sum, t) => sum + t.quantity * t.product.price, 0)

    // Category analysis
    const categoryData = products.reduce(
      (acc, product) => {
        if (!acc[product.category]) {
          acc[product.category] = { count: 0, value: 0 }
        }
        acc[product.category].count += 1
        acc[product.category].value += product.quantity * product.price
        return acc
      },
      {} as Record<string, { count: number; value: number }>,
    )

    const prompt = `
You are a business intelligence AI assistant. Analyze this inventory and transaction data to provide actionable insights.

Business Metrics:
- Total Products: ${totalProducts}
- Total Inventory Value: $${totalValue.toFixed(2)}
- Low Stock Items: ${lowStockCount}
- Total Sales: $${totalSales.toFixed(2)}
- Total Purchases: $${totalPurchases.toFixed(2)}
- Net Profit: $${(totalSales - totalPurchases).toFixed(2)}

Category Breakdown:
${Object.entries(categoryData)
  .map(([category, data]) => `- ${category}: ${data.count} products, $${data.value.toFixed(2)} value`)
  .join("\n")}

Recent Activity:
- Sales transactions: ${salesTransactions.length}
- Purchase transactions: ${purchaseTransactions.length}

Provide 3-5 actionable business insights. Focus on:
1. Inventory optimization opportunities
2. Category performance trends
3. Cash flow observations
4. Risk alerts
5. Growth opportunities

Format as JSON array:
[
  {
    "type": "optimization",
    "title": "Insight Title",
    "description": "Detailed description with specific recommendations",
    "actionable": true,
    "priority": "high"
  }
]

Types: "reorder", "trend", "optimization"
Priority: "high", "medium", "low"
`

    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      prompt,
      temperature: 0.4,
    })

    const insights = JSON.parse(text.trim())
    return insights
  } catch (error) {
    console.error("Error generating business insights:", error)
    return []
  }
}
