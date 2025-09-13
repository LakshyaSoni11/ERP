import express from "express";
import {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  getCategories
} from "../controllers/productController.js";
import {authMiddleware} from "../middleware/authMiddleware.js";

const router = express.Router();

// Product CRUD routes
router.post("/", authMiddleware, createProduct);
router.get("/", getProducts);
router.get("/:id", getProduct);
router.put("/:id", authMiddleware, updateProduct);
router.delete("/:id", authMiddleware, deleteProduct);

// Additional utility routes
router.get("/stock/low", getLowStockProducts);
router.get("/categories/list", getCategories);

export default router;