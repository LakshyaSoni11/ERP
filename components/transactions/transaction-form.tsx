"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { getProducts, type Product } from "@/lib/api"
import { Loader2, Package } from "lucide-react"

interface TransactionFormProps {
  onSubmit: (data: TransactionFormData) => Promise<void>
  onCancel: () => void
}

export interface TransactionFormData {
  product: string
  type: "sale" | "purchase"
  quantity: number
}

export function TransactionForm({ onSubmit, onCancel }: TransactionFormProps) {
  const [formData, setFormData] = useState<TransactionFormData>({
    product: "",
    type: "sale",
    quantity: 1,
  })
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [productsLoading, setProductsLoading] = useState(true)
  const [error, setError] = useState("")

  const selectedProduct = products.find((p) => p._id === formData.product)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const productsData = await getProducts()
        setProducts(productsData)
      } catch (err) {
        console.error("Failed to fetch products:", err)
        setError("Failed to load products")
      } finally {
        setProductsLoading(false)
      }
    }
    fetchProducts()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    // Validation
    if (!formData.product) {
      setError("Please select a product")
      setLoading(false)
      return
    }

    if (formData.quantity < 1) {
      setError("Quantity must be at least 1")
      setLoading(false)
      return
    }

    // Check stock for sales
    if (formData.type === "sale" && selectedProduct) {
      if (selectedProduct.quantity < formData.quantity) {
        setError(`Not enough stock. Available: ${selectedProduct.quantity}`)
        setLoading(false)
        return
      }
    }

    try {
      await onSubmit(formData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: keyof TransactionFormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value)
  }

  const calculateTotal = () => {
    if (!selectedProduct || !formData.quantity) return 0
    return selectedProduct.price * formData.quantity
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Record Transaction</DialogTitle>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <Label htmlFor="type">Transaction Type</Label>
          <Select
            value={formData.type}
            onValueChange={(value: "sale" | "purchase") => handleChange("type", value)}
            disabled={loading}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select transaction type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sale">Sale (Outgoing)</SelectItem>
              <SelectItem value="purchase">Purchase (Incoming)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="product">Product</Label>
          <Select
            value={formData.product}
            onValueChange={(value) => handleChange("product", value)}
            disabled={loading || productsLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder={productsLoading ? "Loading products..." : "Select product"} />
            </SelectTrigger>
            <SelectContent>
              {products.map((product) => (
                <SelectItem key={product._id} value={product._id}>
                  <div className="flex items-center justify-between w-full">
                    <span>{product.name}</span>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Package className="h-3 w-3" />
                      <span>{product.quantity}</span>
                      <span>•</span>
                      <span>{formatCurrency(product.price)}</span>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedProduct && (
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex items-center justify-between text-sm">
              <span>Current Stock:</span>
              <span className="font-medium">{selectedProduct.quantity} units</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Unit Price:</span>
              <span className="font-medium">{formatCurrency(selectedProduct.price)}</span>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity</Label>
          <Input
            id="quantity"
            type="number"
            min="1"
            max={formData.type === "sale" && selectedProduct ? selectedProduct.quantity : undefined}
            value={formData.quantity}
            onChange={(e) => handleChange("quantity", Number.parseInt(e.target.value) || 1)}
            required
            disabled={loading}
          />
          {formData.type === "sale" && selectedProduct && formData.quantity > selectedProduct.quantity && (
            <p className="text-sm text-destructive">Exceeds available stock ({selectedProduct.quantity})</p>
          )}
        </div>

        {selectedProduct && formData.quantity > 0 && (
          <div className="p-3 bg-primary/10 rounded-lg">
            <div className="flex items-center justify-between font-medium">
              <span>Total Value:</span>
              <span className="text-lg">{formatCurrency(calculateTotal())}</span>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading || !formData.product}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Recording...
              </>
            ) : (
              "Record Transaction"
            )}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}
