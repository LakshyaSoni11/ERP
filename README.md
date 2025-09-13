# ERP System - Inventory Management

A modern, full-stack ERP system built with Next.js, Express.js, and MongoDB for comprehensive inventory management with AI-powered insights.

## Features

- **Authentication & Authorization**: Secure user management with JWT tokens
- **Dashboard Analytics**: Real-time inventory insights and business metrics
- **Product Management**: Complete CRUD operations for inventory items
- **Supplier Management**: Manage supplier relationships and contacts
- **Transaction Tracking**: Monitor all inventory movements and changes
- **AI Integration**: Smart reorder suggestions and business insights
- **Responsive Design**: Mobile-first design with dark/light theme support

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn/ui** - Modern UI component library
- **Recharts** - Data visualization
- **SWR** - Data fetching and caching

### Backend
- **Express.js** - Node.js web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### AI & Analytics
- **OpenAI API** - AI-powered insights and suggestions
- **Custom Analytics** - Business intelligence features

## Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB 7.0+
- npm or yarn

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd erp-system
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   # Install frontend dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   cd ..
   \`\`\`

3. **Environment Setup**
   \`\`\`bash
   # Copy environment files
   cp .env.example .env.local
   cp backend/.env.example backend/.env
   
   # Update environment variables with your values
   \`\`\`

4. **Database Setup**
   \`\`\`bash
   # Start MongoDB (if running locally)
   mongod
   
   # Or use Docker
   docker-compose up mongodb -d
   \`\`\`

5. **Start Development Servers**
   \`\`\`bash
   # Terminal 1: Start backend
   cd backend
   npm run dev
   
   # Terminal 2: Start frontend
   npm run dev
   \`\`\`

6. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Default login: admin@erp.com / password

## Docker Deployment

### Using Docker Compose
\`\`\`bash
# Build and start all services
docker-compose up --build

# Run in background
docker-compose up -d

# Stop services
docker-compose down
\`\`\`

### Individual Services
\`\`\`bash
# Backend only
docker build -t erp-backend ./backend
docker run -p 3001:3001 erp-backend

# Frontend only
docker build -t erp-frontend .
docker run -p 3000:3000 erp-frontend
\`\`\`

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Product Endpoints
- `GET /api/products` - Get all products
- `POST /api/products` - Create product
- `GET /api/products/:id` - Get product by ID
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Supplier Endpoints
- `GET /api/suppliers` - Get all suppliers
- `POST /api/suppliers` - Create supplier
- `GET /api/suppliers/:id` - Get supplier by ID
- `PUT /api/suppliers/:id` - Update supplier
- `DELETE /api/suppliers/:id` - Delete supplier

### Transaction Endpoints
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Create transaction
- `GET /api/transactions/:id` - Get transaction by ID

### Reports Endpoints
- `GET /api/reports/low-stock` - Get low stock report
- `GET /api/reports/inventory-value` - Get inventory value report

## Environment Variables

### Frontend (.env.local)
\`\`\`env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
OPENAI_API_KEY=your-openai-api-key
\`\`\`

### Backend (backend/.env)
\`\`\`env
MONGO_URI=mongodb://localhost:27017/erp_system
JWT_SECRET=your-jwt-secret
PORT=3001
NODE_ENV=development
OPENAI_API_KEY=your-openai-api-key
\`\`\`

## Project Structure

\`\`\`
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard pages
│   ├── login/            # Authentication pages
│   └── globals.css       # Global styles
├── backend/              # Express.js backend
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Custom middleware
│   ├── models/          # Mongoose models
│   ├── routes/          # API routes
│   └── server.js        # Server entry point
├── components/          # React components
│   ├── ui/             # Shadcn/ui components
│   └── ...             # Custom components
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
└── docker-compose.yml  # Docker configuration
\`\`\`

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email support@erp-system.com or create an issue in the repository.
