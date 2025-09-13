import express from "express";
import {
  getLowStockProducts,
  getTotalInventoryValue,
  getProductsBySupplier,
} from "../controllers/reportController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/low-stock", authMiddleware, getLowStockProducts);
router.get("/total-value", authMiddleware, getTotalInventoryValue);
router.get("/by-supplier/:supplierId", authMiddleware, getProductsBySupplier);

export default router;
