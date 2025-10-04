# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Architecture Overview

This is a modern Point of Sale (POS) system using a **Supabase-only architecture**. The key architectural decision is that the React frontend communicates directly with Supabase for all database operations and authentication, eliminating the need for a traditional backend API server.

**Data Flow:**
- **Frontend (React) → Supabase (Direct)** - All CRUD operations, authentication, and real-time features
- **Health Check Server (Node.js)** - Minimal Express server only for monitoring and user management

## Technology Stack

### Frontend
- **React.js** - UI framework
- **Tailwind CSS** - Utility-first CSS framework  
- **React Router** - Client-side routing
- **React Hook Form** - Form handling
- **Supabase Client** - Direct database and auth integration
- **Heroicons/Lucide React** - Icons

### Backend & Database
- **Supabase** - Backend-as-a-Service (Database + Auth + Real-time)
- **PostgreSQL** - Relational database (via Supabase)
- **Row Level Security (RLS)** - Secure data access
- **Node.js/Express** - Health check server only

## Common Development Commands

### Installation and Setup
```bash
# Install all dependencies (both root and frontend)
npm run install:all

# Or manually:
npm install
cd frontend && npm install
```

### Development
```bash
# Start both server and frontend concurrently
npm run dev

# Start only the health check server
npm run dev:server

# Start only the frontend
npm run dev:frontend

# Frontend-only development (skip server)
npm run dev:frontend-only
```

### Environment Setup

**Root `.env` file (for health check server):**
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

### Database Operations

```bash
# Set up database schema (run in Supabase SQL Editor)
# Use: database/schema.sql

# The schema includes all tables, indexes, RLS policies, and functions
```

## Project Structure

### Frontend Structure (`frontend/src/`)
```
src/
├── config/supabase.js          # Supabase client configuration
├── contexts/                   # React contexts
│   ├── AuthContext.js         # Authentication state management
│   └── NotificationContext.js # Global notifications
├── utils/api.js               # API layer - all Supabase operations
├── pages/                     # Main application pages
│   ├── Dashboard.js          # Admin dashboard with analytics
│   ├── Products.js           # Product management
│   ├── Customers.js          # Customer management
│   ├── Cars.js               # Vehicle management
│   ├── ProductOperations.js  # Service operations tracking
│   └── TransactionTracking.js # Financial transaction tracking
└── components/               # Reusable UI components
```

### Backend Structure (Root)
```
├── server.js                 # Main health check server
├── config/                   # Configuration files
│   ├── database.js          # Database connection utilities
│   ├── supabase.js          # Server-side Supabase config
│   └── environment.js       # Environment management
├── database/schema.sql       # Complete database schema
└── api/index.js             # Alternative Vercel-compatible API
```

## Key Features and Modules

### 1. Authentication & User Management
- **Supabase Auth** with user metadata for roles
- **Roles**: `admin`, `warehouse`, `reception`
- **User creation** via server-side admin SDK (bypasses signup restrictions)

### 2. Product Management
- **Inventory tracking** with stock levels and movements
- **Product codes** with automatic uniqueness handling
- **Categorical organization** with brands, seasons, sizes
- **Low stock alerts** and out-of-stock monitoring

### 3. Customer Management  
- **Complete customer profiles** with balance tracking
- **Product operations** - services performed on customer items
- **Balance transactions** - payments and debits with automatic balance updates
- **Soft delete** functionality with restoration options

### 4. Sales Management
- **Stock sales** - direct inventory sales
- **Car sales** - sales from mobile vehicles
- **Real-time stock updates** with movement tracking
- **Sales analytics** and reporting

### 5. Vehicle (Cars) Management
- **Car registration** with license plates
- **Product transfers** to vehicles
- **Car-based sales** tracking
- **Transfer history** and inventory management

### 6. Dashboard & Analytics
- **Daily revenue tracking** with automated calculations
- **Cash flow monitoring** including expenses and service income
- **Real-time statistics** for products, customers, and sales
- **Date range filtering** (today, week, month, custom)

## Database Schema Highlights

### Core Tables
- **products** - Inventory with stock tracking, pricing, and metadata
- **customers** - Customer information with balance management  
- **sales** - Direct stock sales transactions
- **car_sales** - Vehicle-based sales transactions
- **product_operations** - Customer service work items
- **product_operation_details** - Detailed work performed
- **balance_transactions** - Customer payment/debit history
- **cars** - Vehicle registration and management
- **car_transfers** - Product transfers to vehicles
- **stock_movements** - Inventory change audit trail

### Key Features
- **Row Level Security (RLS)** on all tables for authenticated users
- **Automatic timestamps** with update triggers
- **Foreign key constraints** with proper cascade behaviors
- **Optimized indexes** for performance on common queries

## Development Guidelines

### Supabase Integration
- Use **direct Supabase client** calls in frontend (`src/utils/api.js`)
- **Server-side operations** only for user management requiring admin privileges
- **Real-time subscriptions** available for live data updates
- **Automatic session management** with token refresh

### Data Handling
- **Snake_case** in database, **camelCase** in frontend with conversion layers
- **Null-safe operations** with proper fallbacks
- **Optimistic updates** where appropriate for better UX
- **Error handling** with user-friendly messages

### Authentication Flow
- **Session persistence** across browser refreshes  
- **Role-based access control** via user metadata
- **Automatic token refresh** handled by Supabase client
- **Protected routes** with authentication guards

### API Organization
- **Modular API structure** in `src/utils/api.js`
- **Consistent error handling** across all operations
- **Standardized response formats** for frontend consumption
- **Optimized queries** with proper filtering and pagination

## Environment-Specific Notes

### Development Environment
- Uses **local MongoDB** for development to avoid mixing with production data
- **CORS configuration** allows multiple local origins for mobile testing
- **Development-friendly error messages** with full stack traces

### Production Environment  
- **Supabase production instance** with MongoDB Atlas fallback rule
- **Restricted CORS** origins for security
- **Error message sanitization** to prevent information leakage
- **Performance monitoring** via health check endpoints

## Troubleshooting

### Common Issues
1. **Supabase connection failures** - Check environment variables and network access
2. **RLS policy violations** - Ensure user authentication and proper permissions  
3. **CORS issues** - Verify allowed origins in server configuration
4. **Database constraints** - Check foreign key relationships when deleting records

### Health Checks
- **Server health**: `GET http://localhost:5050/api/health`
- **Database connectivity**: Built into health check endpoint
- **Supabase status**: Monitored via connection tests in client setup

## Deployment

### Frontend Deployment
- **Build command**: `npm run build` (in frontend directory)
- **Static hosting** compatible (Vercel, Netlify, etc.)
- **Environment variables** must be set with `REACT_APP_` prefix

### Backend Deployment  
- **Serverless compatible** via `api/index.js`
- **Vercel deployment** ready with proper configuration
- **Environment variables** required for Supabase connection

### Database Migration
- **Schema deployment**: Run `database/schema.sql` in Supabase SQL Editor  
- **Idempotent operations**: Schema includes proper `IF NOT EXISTS` checks
- **Data migration**: Manual via Supabase dashboard as needed