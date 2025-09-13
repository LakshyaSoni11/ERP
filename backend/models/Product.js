import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [100, "Product name cannot exceed 100 characters"]
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"]
    },
    sku: {
      type: String,
      required: [true, "SKU is required"],
      trim: true,
      uppercase: true,
      maxlength: [50, "SKU cannot exceed 50 characters"]
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      maxlength: [50, "Category cannot exceed 50 characters"]
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price must be positive"]
    },
    costPrice: {
      type: Number,
      min: [0, "Cost price must be positive"],
      default: 0
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0, "Quantity cannot be negative"],
      default: 0
    },
    minStockLevel: {
      type: Number,
      default: 10,
      min: [0, "Minimum stock level cannot be negative"]
    },
    unit: {
      type: String,
      default: "pcs",
      trim: true,
      maxlength: [20, "Unit cannot exceed 20 characters"]
    },
    barcode: {
      type: String,
      trim: true,
      maxlength: [50, "Barcode cannot exceed 50 characters"]
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, "Location cannot exceed 100 characters"]
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier"
    },
    images: [{
      type: String, // URL to image
      trim: true
    }],
    status: {
      type: String,
      enum: ["active", "inactive", "discontinued"],
      default: "active"
    },
    tags: [{
      type: String,
      trim: true,
      maxlength: [30, "Tag cannot exceed 30 characters"]
    }],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for stock status
productSchema.virtual("stockStatus").get(function() {
  if (this.quantity <= 0) return "out_of_stock";
  if (this.quantity <= this.minStockLevel) return "low_stock";
  return "in_stock";
});

// Virtual for profit margin
productSchema.virtual("profitMargin").get(function() {
  if (this.costPrice && this.price) {
    return ((this.price - this.costPrice) / this.costPrice * 100).toFixed(2);
  }
  return 0;
});

// Index for better search performance
productSchema.index({ name: "text", description: "text", sku: "text" });
productSchema.index({ category: 1 });
productSchema.index({ sku: 1 });
productSchema.index({ quantity: 1, minStockLevel: 1 });

// Pre-save middleware to uppercase SKU
productSchema.pre("save", function(next) {
  if (this.sku) {
    this.sku = this.sku.toUpperCase();
  }
  next();
});

const Product = mongoose.model("Product", productSchema);
export default Product;