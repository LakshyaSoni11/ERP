import express from "express";
import {
  createTransaction,
  getTransactions,
  getTransaction,
} from "../controllers/transactionController.js";
import {authMiddleware} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, createTransaction);
router.get("/", getTransactions);
router.get("/:id", getTransaction);

export default router;
