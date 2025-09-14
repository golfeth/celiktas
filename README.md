# POS System - Supabase Only Architecture

This project is a modern Point of Sale (POS) system with a **Supabase-only architecture**. The frontend communicates directly with Supabase for all database operations and authentication, eliminating the need for a traditional backend server.

## 🏗️ Architecture

**Frontend → Supabase (Direct)**
- React frontend connects directly to Supabase
- No backend API server needed for data operations
- Health check server only for monitoring

## ✨ Features

- **Product Management:** Add, edit products and track inventory
- **Customer Management:** Complete customer information management
- **Category Management:** Organize products by categories
- **Real-time Database:** Powered by Supabase PostgreSQL
- **Direct Supabase Integration:** No backend API layer
- **Modern UI:** Built with React and Tailwind CSS

## 🛠️ Technology Stack

### Frontend
- **React.js** - UI framework
- **Tailwind CSS** - CSS framework
- **React Router** - Routing
- **Supabase Client** - Direct database and auth integration

### Database & Auth
- **Supabase** - Backend-as-a-Service (Database + Auth)
- **PostgreSQL** - Relational database (via Supabase)
- **Row Level Security** - Secure data access

### Health Monitoring
- **Node.js** - Health check server only
- **Express.js** - Minimal server for monitoring

## Installation and Setup

### Requirements
- **Node.js** (v18 or higher)
- **Supabase Account** - Create a free account at [supabase.com](https://supabase.com)
- **npm**

### Supabase Setup

1. **Create a Supabase project:**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note down your project URL and API keys

2. **Set up the database:**
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Run the SQL commands from `database/schema.sql`

3. **Configure authentication:**
   - Go to Authentication settings in Supabase
   - Configure your preferred authentication methods
   - Create your first admin user

### Application Setup

1. **Install dependencies:**
   ```bash
   npm install
   cd frontend && npm install
   ```

2. **Set environment variables:**
   
   **Backend `.env` file:**
   ```env
   NODE_ENV=development
   PORT=5050
   
   # Supabase Configuration
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   SUPABASE_ANON_KEY=your_supabase_anon_key
   
   # CORS Configuration
   CORS_ORIGIN=http://localhost:3000
   FRONTEND_URL=http://localhost:3000
   ```

   **Frontend `.env` file:**
   ```env
   REACT_APP_SUPABASE_URL=your_supabase_project_url
   REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. **Start the application:**
   ```bash
   npm run dev
   ```

4. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5050/api
   - Login with the user you created in Supabase

## Project Structure

```
pos/
├── frontend/                  # React.js frontend
│   ├── src/
│   │   ├── config/           # Supabase client configuration
│   │   ├── contexts/         # React contexts (Auth)
│   │   ├── utils/            # API utilities
│   │   └── ...
├── routes/                    # API routes
├── config/                    # Supabase configuration
├── utils/                     # Supabase utilities
├── middleware/                # Express middleware (Supabase auth)
├── database/                  # Database schema and migrations
└── server.js                  # Main server file
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user info

### Products
- `GET /api/products` - List products (with pagination and filters)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Add new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product (soft delete)

### Customers
- `GET /api/customers` - List customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Add new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer (soft delete)

### Categories
- `GET /api/categories` - List categories
- `GET /api/categories/:id` - Get category by ID
- `POST /api/categories` - Add new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category (soft delete)

## Database Schema

The system uses PostgreSQL through Supabase with the following main tables:

- **categories** - Product categories
- **products** - Product information and inventory
- **customers** - Customer information
- **sales** - Sales transactions (for future implementation)
- **sale_items** - Individual sale items (for future implementation)

All tables include Row Level Security (RLS) policies for secure access control.

## Migration from MongoDB

This system has been fully migrated from MongoDB to Supabase. Key changes include:

- **Database:** MongoDB → PostgreSQL (via Supabase)
- **Authentication:** JWT → Supabase Auth
- **ORM:** Mongoose → Supabase Client
- **Real-time features:** Available through Supabase subscriptions
- **File storage:** Can be easily added via Supabase Storage

## Development Notes

- All API routes now use Supabase for data operations
- Frontend directly connects to Supabase for real-time features
- Authentication is handled by Supabase Auth with automatic token refresh
- Row Level Security ensures data isolation and security
- The system supports both direct Supabase calls and API endpoints

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License