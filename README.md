# Simple User Product API

RESTful API built with Express.js and PostgreSQL featuring JWT authentication, role-based access control, and HATEOAS (REST Level 3).

## Features

✅ **CRUD Operations** - Complete user and product management  
✅ **Query Parameters** - Pagination (take, skip) and search functionality  
✅ **HTTP Methods** - Proper use of GET, POST, PUT, DELETE  
✅ **Standard Response** - Consistent format (code, message, data)  
✅ **JWT Authentication** - OAuth2-inspired token-based auth  
✅ **Soft Delete** - Data preservation with deleted_at and deleted_by  
✅ **Role-Based Access** - Admin and user roles with permissions  
✅ **Database Migrations** - Version-controlled schema changes  
✅ **Seeders** - Sample data for testing  
✅ **Request Validation** - Input sanitization and validation  
✅ **REST Level 3** - HATEOAS with hypermedia links

## Prerequisites

- Node.js 16.x or higher
- PostgreSQL database (Supabase recommended)
- npm or yarn

## Quick Setup

### 1. Clone and Install

```bash
# Install dependencies
npm install
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Server
PORT=3000
NODE_ENV=development

# Database (Get from Supabase: Settings > Database)
DB_HOST=db.xxxxxxxxxxxxx.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=your-supabase-password

# JWT (Generate: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=your-generated-secret-key-here
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
```

### 3. Setup Supabase Database

1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Go to **Settings** → **Database**
4. Copy connection details to `.env`
5. Enable **Direct Connection** (for migrations)

### 4. Initialize Database

```bash
npm run db:init
```

This will:

- Create tables (users, products)
- Add indexes
- Seed sample data

### 5. Start Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Server runs at: **http://localhost:3000**

## Default Accounts

After initialization, these accounts are available:

| Email          | Password  | Role  |
| -------------- | --------- | ----- |
| admin@test.com | Admin123! | admin |
| john@test.com  | User123!  | user  |
| jane@test.com  | User123!  | user  |

## API Documentation

### Base URL

```
http://localhost:3000/api
```

### Response Format

**Success:**

```json
{
  "code": 200,
  "message": "Success message",
  "data": {
    // Response data
    "_links": {
      // HATEOAS links
    }
  }
}
```

**Error:**

```json
{
  "code": 400,
  "message": "Error message",
  "data": {
    "errors": [
      {
        "field": "email",
        "message": "Email is required"
      }
    ]
  }
}
```

### Authentication Endpoints

#### Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123!",
  "name": "John Doe",
  "role": "user"  // optional
}
```

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123!"
}
```

#### Refresh Token

```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refresh_token": "your-refresh-token"
}
```

#### Logout

```http
POST /api/auth/logout
Authorization: Bearer your-access-token
```

### User Endpoints

#### Get All Users (Admin Only)

```http
GET /api/users?take=10&skip=0&search=john
Authorization: Bearer admin-token
```

#### Get User by ID

```http
GET /api/users/{id}
Authorization: Bearer your-token
```

#### Update User

```http
PUT /api/users/{id}
Authorization: Bearer your-token
Content-Type: application/json

{
  "name": "New Name",
  "email": "newemail@example.com",
  "password": "NewPass123!"
}
```

#### Delete User (Admin Only)

```http
DELETE /api/users/{id}
Authorization: Bearer admin-token
```

### Product Endpoints

#### Get All Products (Public)

```http
GET /api/products?take=10&skip=0&search=laptop&user_id=uuid
```

Query Parameters:

- `take` - Number of items (1-100, default: 10)
- `skip` - Offset (default: 0)
- `search` - Search in product name (case-insensitive)
- `user_id` - Filter by owner

#### Get Product by ID (Public)

```http
GET /api/products/{id}
```

#### Create Product (Authenticated)

```http
POST /api/products
Authorization: Bearer your-token
Content-Type: application/json

{
  "name": "Product Name",
  "description": "Product description",
  "price": 100000,
  "stock": 50
}
```

#### Update Product (Owner or Admin)

```http
PUT /api/products/{id}
Authorization: Bearer your-token
Content-Type: application/json

{
  "name": "Updated Name",
  "price": 150000,
  "stock": 30
}
```

#### Delete Product (Owner or Admin)

```http
DELETE /api/products/{id}
Authorization: Bearer your-token
```

## Access Control

### Guest (Unauthenticated)

- ✅ View product list
- ✅ View product details
- ❌ Create/Update/Delete products
- ❌ Access user endpoints

### User (Authenticated)

- ✅ All guest permissions
- ✅ Create products
- ✅ Update own products
- ✅ Delete own products
- ✅ View own profile
- ✅ Update own profile
- ❌ Access other users' profiles
- ❌ Delete users

### Admin

- ✅ All user permissions
- ✅ View all users
- ✅ Update any user
- ✅ Delete any user
- ✅ Update any product
- ✅ Delete any product
- ✅ View soft-deleted items

## HATEOAS Examples

### Product List Response (Guest)

```json
{
  "code": 200,
  "message": "Products retrieved successfully",
  "data": {
    "products": [
      {
        "id": "uuid",
        "name": "Laptop",
        "price": 15000000,
        "_links": {
          "self": {
            "href": "/api/products/uuid",
            "method": "GET"
          }
        }
      }
    ],
    "_links": {
      "self": { "href": "/api/products?take=10&skip=0", "method": "GET" },
      "next": { "href": "/api/products?take=10&skip=10", "method": "GET" },
      "login": {
        "href": "/api/auth/login",
        "method": "POST",
        "description": "Login to create, update, or delete products"
      }
    }
  }
}
```

### Product Detail (Owner)

```json
{
  "code": 200,
  "data": {
    "id": "uuid",
    "name": "Laptop",
    "_links": {
      "self": { "href": "/api/products/uuid", "method": "GET" },
      "update": { "href": "/api/products/uuid", "method": "PUT" },
      "delete": { "href": "/api/products/uuid", "method": "DELETE" },
      "owner": { "href": "/api/users/owner-uuid", "method": "GET" }
    }
  }
}
```

## Testing

```bash
# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run functional tests only
npm run test:functional

# Run with coverage
npm test -- --coverage
```

## Project Structure

```
backend-test/
├── src/
│   ├── config/           # Configuration files
│   ├── database/         # Migrations and seeders
│   ├── middleware/       # Auth, validation, error handling
│   ├── controllers/      # Business logic
│   ├── routes/           # API routes
│   ├── validators/       # Request validation rules
│   ├── repositories/     # Database queries
│   └── utils/            # Helper functions
├── tests/
│   ├── unit/             # Unit tests
│   └── functional/       # API integration tests
├── .env                  # Environment variables (create from .env.example)
├── package.json
└── server.js             # Entry point
```

## Validation Rules

### Registration

- Email: valid format, unique
- Password: min 8 chars, must contain letter & number
- Name: min 3 chars

### Product

- Name: 3-255 chars
- Description: max 1000 chars
- Price: 0 - 999,999,999.99
- Stock: integer, min 0

### Query Parameters

- take: 1-100 (default: 10)
- skip: min 0 (default: 0)
- search: min 2 chars

## Soft Delete

Deleted items:

- Have `deleted_at` timestamp
- Have `deleted_by` reference to deleter
- Hidden from regular users
- Visible to admins with `is_deleted: true` flag

## Troubleshooting

### Database Connection Error

```
Error: connect ECONNREFUSED
```

**Solution:** Check Supabase credentials in `.env`, ensure project is not paused

### Port Already in Use

```
Error: listen EADDRINUSE :::3000
```

**Solution:** Change PORT in `.env` or kill process using port 3000

### JWT Error

```
Error: secretOrPrivateKey must have a value
```

**Solution:** Ensure JWT_SECRET is set in `.env`

### Migration Fails

```
Error: relation "users" already exists
```

**Solution:** Drop existing tables or use a fresh database

## NPM Scripts

| Command                   | Description                               |
| ------------------------- | ----------------------------------------- |
| `npm start`               | Start production server                   |
| `npm run dev`             | Start development server with auto-reload |
| `npm run db:init`         | Run migrations and seeders                |
| `npm test`                | Run all tests with coverage               |
| `npm run test:unit`       | Run unit tests only                       |
| `npm run test:functional` | Run functional tests only                 |

## Database Schema

### users

```sql
id              UUID PRIMARY KEY
email           VARCHAR(255) UNIQUE NOT NULL
password        VARCHAR(255) NOT NULL
name            VARCHAR(255) NOT NULL
role            VARCHAR(50) DEFAULT 'user'
refresh_token   TEXT
created_at      TIMESTAMP
updated_at      TIMESTAMP
deleted_at      TIMESTAMP
deleted_by      UUID REFERENCES users(id)
```

### products

```sql
id              UUID PRIMARY KEY
name            VARCHAR(255) NOT NULL
description     TEXT
price           DECIMAL(10,2) NOT NULL
stock           INTEGER DEFAULT 0
user_id         UUID NOT NULL REFERENCES users(id)
created_at      TIMESTAMP
updated_at      TIMESTAMP
deleted_at      TIMESTAMP
deleted_by      UUID REFERENCES users(id)
```

## Technologies Used

- **Express.js** - Web framework
- **PostgreSQL** - Database
- **pg** - PostgreSQL client
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **express-validator** - Request validation
- **Jest** - Testing framework
- **Supertest** - API testing

## Security Features

- Password hashing with bcrypt (10 rounds)
- JWT token expiration (15 min access, 7 days refresh)
- Input validation and sanitization
- SQL injection prevention (parameterized queries)
- Role-based access control
- Soft delete for data preservation

## License

ISC
