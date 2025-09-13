import { motion } from "framer-motion";
import { Package, Users, Receipt } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useEffect, useState } from "react";
import axios from "axios";

const salesData = [
  { month: "Jan", sales: 4000, purchases: 2400 },
  { month: "Feb", sales: 3000, purchases: 1398 },
  { month: "Mar", sales: 2000, purchases: 9800 },
  { month: "Apr", sales: 2780, purchases: 3908 },
  { month: "May", sales: 1890, purchases: 4800 },
  { month: "Jun", sales: 2390, purchases: 3800 },
];

const COLORS = [
  "hsl(221, 83%, 53%)",
  "hsl(221, 83%, 58%)",
  "hsl(221, 83%, 63%)",
  "hsl(221, 83%, 68%)",
  "hsl(221, 83%, 73%)",
];

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [totalValue, setTotalValue] = useState(0);
  const [categoryData, setCategoryData] = useState([]);

  useEffect(() => {
    axios
      .get("/api/products", { withCredentials: true })
      .then((res) => setProducts(res.data))
      .catch(() => setProducts([]));
    axios
      .get("/api/suppliers", { withCredentials: true })
      .then((res) => setSuppliers(res.data))
      .catch(() => setSuppliers([]));
    axios
      .get("/api/transactions", { withCredentials: true })
      .then((res) => setTransactions(res.data))
      .catch(() => setTransactions([]));
    axios
      .get("/api/reports/total-value", { withCredentials: true })
      .then((res) => setTotalValue(res.data.data))
      .catch(() => setTotalValue(0));
  }, []);

  // Ensure products is always an array before using forEach
  const safeProducts = Array.isArray(products) ? products : [];

  useEffect(() => {
    // Build category chart data from products
    const catMap = {};
    safeProducts.forEach((p) => {
      if (!catMap[p.category]) catMap[p.category] = 0;
      catMap[p.category] += p.quantity ?? p.stock ?? 0;
    });
    setCategoryData(
      Object.entries(catMap).map(([name, value]) => ({ name, value }))
    );
  }, [products]);

  const stats = [
    {
      title: "Total Products",
      value: products.length,
      icon: Package,
      trend: { value: 12, isPositive: true },
    },
    {
      title: "Total Suppliers",
      value: suppliers.length,
      icon: Users,
      trend: { value: 8, isPositive: true },
    },
    {
      title: "Total Transactions",
      value: transactions.length,
      icon: Receipt,
      trend: { value: 23, isPositive: true },
    },
    {
      title: "Inventory Value",
      value: `$${totalValue}`,
      icon: Package,
      trend: { value: 5, isPositive: true },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Overview</h1>
          <p className="text-muted-foreground mt-2">
            Welcome back! Here's what's happening with your inventory.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <StatCard {...stat} />
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales vs Purchases Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="erp-card">
            <CardHeader>
              <CardTitle>Sales vs Purchases</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar
                    dataKey="sales"
                    fill="hsl(221, 83%, 53%)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="purchases"
                    fill="hsl(220, 14.3%, 95.9%)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Product Categories Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="erp-card">
            <CardHeader>
              <CardTitle>Product Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
