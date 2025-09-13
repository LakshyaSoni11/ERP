/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddTransactionModal({
  isOpen,
  onClose,
  onAdded,
}: AddTransactionModalProps & { onAdded?: () => void }) {
  const { toast } = useToast();
  const [products, setProducts] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    productId: "",
    quantity: "",
    type: "" as "sale" | "purchase" | "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [calculatedTotal, setCalculatedTotal] = useState(0);

  useEffect(() => {
    fetch("https://erp-s1rm.onrender.com/api/products", {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => setProducts(data));
  }, []);

  useEffect(() => {
    if (formData.productId && formData.quantity) {
      const product = products.find((p) => p._id === formData.productId);
      if (product) {
        const total = product.price * parseInt(formData.quantity);
        setCalculatedTotal(total);
      }
    } else {
      setCalculatedTotal(0);
    }
  }, [formData.productId, formData.quantity, products]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!formData.productId) newErrors.productId = "Product is required";
    if (!formData.quantity || parseInt(formData.quantity) <= 0)
      newErrors.quantity = "Valid quantity is required";
    if (!formData.type) newErrors.type = "Transaction type is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      try {
        const res = await fetch(
          "https://erp-s1rm.onrender.com/api/transactions",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              product: formData.productId,
              type: formData.type,
              quantity: parseInt(formData.quantity),
            }),
          }
        );
        const data = await res.json();
        if (res.ok) {
          toast({
            title: "Transaction Added Successfully",
            description: `${formData.type} of ${formData.quantity} ${
              products.find((p) => p._id === formData.productId)?.name
            } recorded for $${calculatedTotal.toFixed(2)}.`,
          });
          setFormData({ productId: "", quantity: "", type: "" });
          setCalculatedTotal(0);
          onClose();
          if (onAdded) onAdded();
        } else {
          setErrors({ api: data.message || "Failed to add transaction" });
        }
      } catch (err) {
        setErrors({ api: "Network error" });
      }
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const selectedProduct = products.find((p) => p._id === formData.productId);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Transaction</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="product">Product</Label>
            <Select
              value={formData.productId}
              onValueChange={(value) => handleChange("productId", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select product" />
              </SelectTrigger>
              <SelectContent>
                {products.map((product) => (
                  <SelectItem key={product._id} value={product._id}>
                    {product.name} - ${product.price.toFixed(2)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.productId && (
              <p className="text-sm text-destructive">{errors.productId}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Transaction Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => handleChange("type", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sale">Sale</SelectItem>
                <SelectItem value="purchase">Purchase</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-sm text-destructive">{errors.type}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              placeholder="Enter quantity"
              value={formData.quantity}
              onChange={(e) => handleChange("quantity", e.target.value)}
            />
            {errors.quantity && (
              <p className="text-sm text-destructive">{errors.quantity}</p>
            )}
          </div>
          {/* Total Value Display */}
          {selectedProduct && formData.quantity && (
            <div className="bg-muted p-3 rounded-lg">
              <div className="flex justify-between items-center text-sm">
                <span>Unit Price:</span>
                <span>${selectedProduct.price.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span>Quantity:</span>
                <span>{formData.quantity}</span>
              </div>
              <div className="flex justify-between items-center font-medium text-base border-t pt-2 mt-2">
                <span>Total Value:</span>
                <span className="text-primary">
                  ${calculatedTotal.toFixed(2)}
                </span>
              </div>
            </div>
          )}
          {errors.api && (
            <p className="text-sm text-destructive">{errors.api}</p>
          )}
          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="erp-gradient">
              Add Transaction
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
