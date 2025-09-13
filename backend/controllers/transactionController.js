import Transaction from "../models/Transaction.js";
import Product from "../models/Product.js";

// Record new transaction
export const createTransaction = async (req, res) => {
  try {
    const { product, type, quantity } = req.body;
    if (!product || !type || !quantity) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (!["sale", "purchase"].includes(type)) {
      return res.status(400).json({ message: "Invalid transaction type" });
    }
    if (quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }
    const prod = await Product.findById(product);
    if (!prod) {
      return res.status(404).json({ message: "Product not found" });
    }
    let newQuantity = prod.quantity || 0;
    if (type === "sale") {
      if (newQuantity < quantity) {
        return res.status(400).json({ message: "Not enough stock for sale" });
      }
      newQuantity -= quantity;
    } else if (type === "purchase") {
      newQuantity += quantity;
    }
    prod.quantity = newQuantity;
    await prod.save();
    const transaction = await Transaction.create({ product, type, quantity });
    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// List all transactions
export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find().populate("product");
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single transaction
export const getTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id).populate(
      "product"
    );
    if (!transaction)
      return res.status(404).json({ message: "Transaction not found" });
    res.status(200).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
