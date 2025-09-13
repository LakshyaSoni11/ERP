import Product from "../models/Product.js";

// GET /api/reports/low-stock
export const getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({ quantity: { $lt: 10 } });
    res.json({ status: "success", data: products });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// GET /api/reports/total-value
export const getTotalInventoryValue = async (req, res) => {
  try {
    const result = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalValue: { $sum: { $multiply: ["$price", "$quantity"] } },
        },
      },
    ]);
    res.json({ status: "success", data: result[0]?.totalValue || 0 });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// GET /api/reports/by-supplier/:supplierId
export const getProductsBySupplier = async (req, res) => {
  try {
    const { supplierId } = req.params;
    const products = await Product.find({ supplier: supplierId });
    res.json({ status: "success", data: products });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};
