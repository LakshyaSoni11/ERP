import { type NextRequest, NextResponse } from "next/server"
import { generateReorderSuggestions } from "@/lib/ai"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api"

export async function GET(request: NextRequest) {
  try {
    // Fetch data from backend API
    const [productsResponse, transactionsResponse] = await Promise.all([
      fetch(`${API_BASE}/products`, {
        headers: {
          Cookie: request.headers.get("cookie") || "",
        },
      }),
      fetch(`${API_BASE}/transactions`, {
        headers: {
          Cookie: request.headers.get("cookie") || "",
        },
      }),
    ])

    if (!productsResponse.ok || !transactionsResponse.ok) {
      return NextResponse.json({ error: "Failed to fetch data from backend" }, { status: 500 })
    }

    const products = await productsResponse.json()
    const transactions = await transactionsResponse.json()

    // Generate AI suggestions
    const suggestions = await generateReorderSuggestions(products, transactions)

    return NextResponse.json({ suggestions })
  } catch (error) {
    console.error("Error generating reorder suggestions:", error)
    return NextResponse.json({ error: "Failed to generate reorder suggestions" }, { status: 500 })
  }
}
