# Mini Module Project - TypeScript Express API with MySQL & Prisma

A professional RESTful API built with TypeScript, Express.js, MySQL database, and Prisma ORM using modular architecture.

## 🚀 Features

- **Modular Architecture**: Clean separation of concerns with modules for Auth, Users, and Courses
- **MySQL Database**: Persistent data storage with Prisma ORM
- **JWT Authentication**: Secure token-based authentication with role-based access control
- **Input Validation**: Comprehensive input validation using Zod schemas
- **File Upload**: Secure image upload functionality for course assets
- **Error Handling**: Centralized error handling with custom error classes
- **Testing**: Comprehensive test coverage with Jest and Supertest
- **TypeScript**: Fully typed codebase for better development experience
- **Database Migrations**: Version-controlled database schema changes

## 📁 Project Structure

```
├── prisma/
│   ├── schema.prisma      # Database schema definition
│   └── migrations/        # Database migration files
├── module/
│   ├── auth/             # Authentication module
│   ├── courses/          # Course management module
│   └── users/            # User management module
├── shared/
│   ├── Errors/           # Custom error classes
│   ├── middlewares/      # Express middlewares
│   ├── repository/       # Generic repository pattern with Prisma
│   ├── types/            # TypeScript type definitions
│   └── utils/            # Utility functions
├── src/
│   └── __tests__/        # Test files and helpers
├── uploads/              # File upload directory
├── ERD.md               # Entity Relationship Diagram
└── DATABASE_SETUP.md    # Database setup guide
```

## 🛠️ Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type safety and modern JavaScript features
- **MySQL** - Relational database
- **Prisma** - Modern database toolkit and ORM
- **Zod** - Schema validation
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **Jest** - Testing framework
- **Supertest** - HTTP assertions

## 🗄️ Database Schema

### User Entity
- `id` (UUID, Primary Key)
- `name` (String, Required)
- `email` (String, Unique, Required)
- `password` (String, Hashed, Required)
- `role` (Enum: ADMIN, COACH, STUDENT)
- `createdAt`, `updatedAt` (Timestamps)

### Course Entity
- `id` (UUID, Primary Key)
- `title` (String, Required)
- `description` (Text, Required)
- `image` (String, Optional)
- `creatorId` (Foreign Key to User)
- `createdAt`, `updatedAt` (Timestamps)

### Relationships
- **User → Courses** (One-to-Many): A user can create multiple courses
- **Course → User** (Many-to-One): Each course has one creator

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MySQL Server (v8.0 or higher)
- npm or yarn

### 1. Clone the repository
```bash
git clone <repository-url>
cd mini-module-project
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up MySQL Database
```sql
-- Connect to MySQL and create databases
CREATE DATABASE mini_module_project;
CREATE DATABASE mini_module_project_test;
```

### 4. Configure environment variables

Create `.env` file:
```env
# MySQL Database Configuration
DATABASE_URL="mysql://root:password@localhost:3306/mini_module_project"

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h
PORT=3000
SALT_ROUNDS=12
```

Create `.env.test` file:
```env
NODE_ENV=test
DATABASE_URL="mysql://root:password@localhost:3306/mini_module_project_test"
JWT_SECRET=test-jwt-secret-key-for-testing-only
JWT_EXPIRES_IN=1h
SALT_ROUNDS=4
PORT=3001
```

### 5. Set up database schema
```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# (Optional) Open Prisma Studio to view data
npm run db:studio
```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

### Database Management
```bash
# Generate Prisma client
npm run db:generate

# Create and apply new migration
npm run db:migrate

# Reset database (⚠️ Destructive)
npm run db:reset

# Open Prisma Studio
npm run db:studio

# Seed database with initial data
npm run db:seed
```

### Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 🔐 Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### User Roles
- **ADMIN**: Full access to all resources
- **COACH**: Can create and manage courses
- **STUDENT**: Can view courses (default role)

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### User Endpoints

#### Get Profile
```http
GET /users/profile
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "updated@example.com"
}
```

#### Create Coach (Admin only)
```http
POST /users/coaches
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "Coach Name",
  "email": "coach@example.com",
  "password": "password123"
}
```

### Course Endpoints

#### Get All Courses
```http
GET /courses
```

#### Get Course by ID
```http
GET /courses/:id
```

#### Create Course (Coach/Admin only)
```http
POST /courses
Authorization: Bearer <token>
Content-Type: multipart/form-data

title=Course Title
description=Course Description
image=<file>
```

#### Update Course (Owner/Admin only)
```http
PUT /courses/:id
Authorization: Bearer <token>
Content-Type: multipart/form-data

title=Updated Title
description=Updated Description
image=<file>
```

#### Delete Course (Owner/Admin only)
```http
DELETE /courses/:id
Authorization: Bearer <token>
```

## 🧪 Testing

The project includes comprehensive tests covering:

- **Authentication**: Registration, login, and JWT validation
- **User Management**: Profile operations and role-based access
- **Course Management**: CRUD operations with proper authorization
- **Database Integration**: Real database operations with automatic setup/teardown
- **Error Handling**: Various error scenarios and edge cases
- **Input Validation**: Schema validation and data integrity

### Test Structure
```
src/__tests__/
├── courses.test.ts           # Course module tests
├── setup.ts                 # Test configuration & database setup
└── helpers/
    ├── app.helper.ts            # Test app setup
    ├── auth.helper.ts           # Authentication helpers
    ├── database.helper.ts       # Database test utilities
    └── fake-data.helper.ts      # Test data generation
```

### Test Database
- Tests use a separate MySQL database (`mini_module_project_test`)
- Database is automatically set up and torn down for each test suite
- Each test starts with a clean database state
- Real database operations ensure integration testing accuracy

## 🔒 Security Features

- **Password Hashing**: Bcrypt with configurable salt rounds
- **JWT Security**: Signed tokens with expiration
- **Input Validation**: Comprehensive schema validation
- **Role-Based Access**: Granular permission system
- **File Upload Security**: Type and size restrictions
- **Error Sanitization**: No sensitive data in error responses
- **Database Security**: Parameterized queries via Prisma ORM

## 🗂️ Database Features

- **Migrations**: Version-controlled schema changes
- **Relationships**: Proper foreign key constraints
- **Indexes**: Optimized queries for email, creatorId, and title
- **Data Integrity**: Referential integrity and validation at database level
- **Connection Pooling**: Efficient database connection management
- **Transaction Support**: ACID compliance for data consistency

## 🎯 Default Admin User

The application creates a default admin user on startup:
- Email: `admin@no.com`
- Password: `admin123`

⚠️ **Important**: Change these credentials in production!

## 📊 Entity Relationship Diagram

See [ERD.md](ERD.md) for a detailed visual representation of the database schema and relationships.

## 🔧 Database Setup Guide

See [DATABASE_SETUP.md](DATABASE_SETUP.md) for detailed instructions on setting up MySQL and running migrations.

## 📝 Migration from In-Memory Storage

This version has been enhanced from the previous in-memory storage to use persistent MySQL database:

### Key Changes:
1. **Repository Layer**: Updated to use Prisma ORM instead of arrays
2. **Services**: Updated to handle async database operations
3. **Controllers**: Updated to await async service calls
4. **Tests**: Updated to work with real database (with automatic setup/teardown)
5. **Schema**: Defined in Prisma schema with proper relationships and constraints

### Benefits:
- **Data Persistence**: Data survives server restarts
- **Data Integrity**: Foreign key constraints and validations
- **Performance**: Indexed queries and optimized database operations
- **Scalability**: Production-ready database solution
- **Migrations**: Version-controlled schema evolution

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Run database migrations if schema changes
7. Update documentation
8. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions, please create an issue in the repository.

---

Built with ❤️ using TypeScript, Express.js, MySQL, and Prisma ORM