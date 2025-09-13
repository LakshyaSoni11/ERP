import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";

// Load environment variables first
dotenv.config();

console.log("🚀 Starting ERP Backend Server for MongoDB Compass...");
console.log("📍 Port:", process.env.PORT || 5001);
console.log("🗄️ MongoDB URI:", process.env.MONGO_URI ? "✅ Found" : "❌ Missing");
console.log("🔐 JWT Secret:", process.env.JWT_SECRET ? "✅ Found" : "❌ Missing");

const app = express();
const PORT = process.env.PORT || 5001;

// CORS configuration
const corsOptions = {
  origin: [
    "http://localhost:3000",  // Next.js default
    "http://localhost:3001",  // Alternative Next.js
    "http://localhost:8081",  // Alternative port
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie', 'X-Requested-With'],
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// MongoDB Connection Event Listeners
mongoose.connection.on('connected', () => {
  console.log('🔗 Mongoose connected to MongoDB');
  console.log('📊 Database Name:', mongoose.connection.name);
  console.log('🎯 MongoDB Compass Connection: mongodb://127.0.0.1:27017');
  console.log('💡 Open MongoDB Compass and connect to see your data!');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('🔌 Mongoose disconnected');
});

// Basic health check route
app.get('/api/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState;
  const dbStatusText = {
    0: 'disconnected',
    1: 'connected', 
    2: 'connecting',
    3: 'disconnecting'
  }[dbStatus] || 'unknown';

  res.json({ 
    status: 'OK', 
    message: 'ERP Backend Server is running',
    timestamp: new Date().toISOString(),
    port: PORT,
    database: {
      status: dbStatusText,
      name: mongoose.connection.name || 'not connected',
      host: mongoose.connection.host || 'not connected'
    },
    compass: {
      connectionString: 'mongodb://127.0.0.1:27017',
      databaseName: process.env.DB_NAME || 'erp_system'
    }
  });
});

// Import routes with detailed error handling
let authRoutes, productRoutes, supplierRoutes, transactionRoutes, reportRoutes;

try {
  authRoutes = (await import("./routes/authRoutes.js")).default;
  console.log("✅ authRoutes loaded");
} catch (error) {
  console.log("❌ authRoutes failed:", error.message);
  console.log("📁 Make sure ./routes/authRoutes.js exists");
}

try {
  productRoutes = (await import("./routes/productRoutes.js")).default;
  console.log("✅ productRoutes loaded");
} catch (error) {
  console.log("❌ productRoutes failed:", error.message);
  console.log("📁 Make sure ./routes/productRoutes.js exists");
}

try {
  supplierRoutes = (await import("./routes/supplierRoutes.js")).default;
  console.log("✅ supplierRoutes loaded");
} catch (error) {
  console.log("❌ supplierRoutes failed:", error.message);
  console.log("📁 Make sure ./routes/supplierRoutes.js exists");
}

try {
  transactionRoutes = (await import("./routes/transactionRoutes.js")).default;
  console.log("✅ transactionRoutes loaded");
} catch (error) {
  console.log("❌ transactionRoutes failed:", error.message);
  console.log("📁 Make sure ./routes/transactionRoutes.js exists");
}

try {
  reportRoutes = (await import("./routes/reportRoutes.js")).default;
  console.log("✅ reportRoutes loaded");
} catch (error) {
  console.log("❌ reportRoutes failed:", error.message);
  console.log("📁 Make sure ./routes/reportRoutes.js exists");
}

// Apply routes
if (authRoutes) app.use("/api/auth", authRoutes);
if (productRoutes) app.use("/api/products", productRoutes);
if (supplierRoutes) app.use("/api/suppliers", supplierRoutes);
if (transactionRoutes) app.use("/api/transactions", transactionRoutes);
if (reportRoutes) app.use("/api/reports", reportRoutes);

// Test route for MongoDB Compass data viewing
app.get('/api/collections', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const collections = await mongoose.connection.db.listCollections().toArray();
      res.json({
        database: mongoose.connection.name,
        collections: collections.map(col => col.name),
        compassTip: "Open MongoDB Compass and navigate to your database to see these collections"
      });
    } else {
      res.status(503).json({ message: "Database not connected" });
    }
  } catch (error) {
    res.status(500).json({ message: "Error fetching collections", error: error.message });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error("🚨 Server Error:", error);
  res.status(500).json({ 
    message: "Internal server error",
    ...(process.env.NODE_ENV === 'development' && { error: error.message })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    message: `Route ${req.originalUrl} not found`,
    availableRoutes: [
      'GET /api/health',
      'GET /api/collections',
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/auth/me',
      'GET /api/products',
      'POST /api/products'
    ]
  });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🔄 Gracefully shutting down...');
  try {
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

// Start server function
async function startServer() {
  try {
    // Start the Express server first
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
      console.log(`📋 Collections info: http://localhost:${PORT}/api/collections`);
      console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    // Then connect to MongoDB
    if (process.env.MONGO_URI) {
      console.log("🔄 Connecting to MongoDB...");
      
      await mongoose.connect(process.env.MONGO_URI, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        family: 4 // Use IPv4, skip trying IPv6
      });

      console.log("✅ Connected to MongoDB successfully!");
      console.log("💡 MongoDB Compass Instructions:");
      console.log("   1. Open MongoDB Compass");
      console.log("   2. Connect to: mongodb://127.0.0.1:27017");
      console.log("   3. Look for database: " + (process.env.DB_NAME || 'erp_system'));
      console.log("   4. Create some data through your app to see collections appear!");

    } else {
      console.log("⚠️ No MongoDB URI provided");
      console.log("📝 Please check your .env file");
    }

  } catch (error) {
    console.error("❌ Failed to connect to MongoDB:", error.message);
    console.log("\n🔧 Troubleshooting for MongoDB Compass:");
    console.log("   1. Make sure MongoDB is installed and running");
    console.log("   2. Check if MongoDB service is started:");
    console.log("      Windows: net start MongoDB");
    console.log("      Mac/Linux: brew services start mongodb-community");
    console.log("   3. Try connecting with MongoDB Compass first");
    console.log("   4. Default MongoDB runs on port 27017");
    console.log("\n⚠️ Server is running but database features won't work until MongoDB is connected");
  }
}


startServer();