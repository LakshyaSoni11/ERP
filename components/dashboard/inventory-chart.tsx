"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import type { Product } from "@/lib/api"

interface InventoryChartProps {
  products: Product[]
}

export function InventoryChart({ products }: InventoryChartProps) {
  // Group products by category and calculate total quantity for each
  const categoryData = Array.isArray(products)
    ? products.reduce((acc: Record<string, number>, product: Product) => {
        const category = product.category;
        acc[category] = (acc[category] || 0) + product.quantity;
        return acc;
      }, {})
    : {};

  // Convert the aggregated data into the format Recharts expects: [{ name: "Category", value: 123 }]
  const chartData = Object.keys(categoryData).map(category => ({
    name: category,
    value: categoryData[category],
  }));

  const COLORS = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Inventory Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No inventory data available</p>
        ) : (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value" // Ensure dataKey matches the property name in chartData
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [value, name]}
                  labelFormatter={(label) => `Category: ${label}`}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}