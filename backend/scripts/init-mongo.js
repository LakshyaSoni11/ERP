// MongoDB initialization script for Docker
const db = db.getSiblingDB("erp_system")

// Create collections
db.createCollection("users")
db.createCollection("products")
db.createCollection("suppliers")
db.createCollection("transactions")

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true })
db.products.createIndex({ sku: 1 }, { unique: true })
db.products.createIndex({ name: "text", description: "text" })
db.suppliers.createIndex({ email: 1 }, { unique: true })
db.transactions.createIndex({ createdAt: -1 })
db.transactions.createIndex({ productId: 1 })

// Insert default admin user
db.users.insertOne({
  name: "Admin User",
  email: "admin@erp.com",
  password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
  role: "admin",
  createdAt: new Date(),
  updatedAt: new Date(),
})

// Insert sample data
db.suppliers.insertMany([
  {
    name: "Tech Supplies Co.",
    email: "contact@techsupplies.com",
    phone: "+1-555-0123",
    address: "123 Tech Street, Silicon Valley, CA 94000",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Office Materials Ltd.",
    email: "sales@officematerials.com",
    phone: "+1-555-0456",
    address: "456 Business Ave, New York, NY 10001",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
])

print("Database initialized successfully!")
