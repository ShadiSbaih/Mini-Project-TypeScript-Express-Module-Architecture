# Database Setup Guide

## Prerequisites

Before running this application with MySQL + Prisma, you need to:

1. **Install MySQL Server**
   - Download and install MySQL Server from [https://dev.mysql.com/downloads/mysql/]
   - During installation, set a root password (e.g., "password")
   - Start MySQL service

2. **Create Databases**
   ```sql
   CREATE DATABASE mini_module_project;
   CREATE DATABASE mini_module_project_test;
   ```

## Environment Configuration

### Development Environment (.env)
```env
# MySQL Database Configuration
DATABASE_URL="mysql://root:password@localhost:3306/mini_module_project"

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h
PORT=3000
SALT_ROUNDS=12
```

### Test Environment (.env.test)
```env
NODE_ENV=test
PORT=3001
JWT_SECRET=test-jwt-secret-key-for-testing-only
JWT_EXPIRES_IN=1h
SALT_ROUNDS=4

# Test Database Configuration
DATABASE_URL="mysql://root:password@localhost:3306/mini_module_project_test"
```

## Database Migration

1. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

2. **Run Initial Migration**
   ```bash
   npx prisma migrate dev --name init
   ```

3. **View Database (Optional)**
   ```bash
   npx prisma studio
   ```

## Running the Application

1. **Development Mode**
   ```bash
   npm run dev
   ```

2. **Run Tests**
   ```bash
   npm test
   ```

3. **Run Tests with Coverage**
   ```bash
   npm run test:coverage
   ```

## Troubleshooting

### Database Connection Issues
- Ensure MySQL server is running on port 3306
- Verify username/password in DATABASE_URL
- Check if the databases exist

### Migration Issues
- If you get migration errors, try resetting the database:
  ```bash
  npx prisma migrate reset
  ```

### Test Database Issues
- Tests automatically set up and tear down test data
- If tests fail due to database issues, ensure the test database exists and is accessible

## Database Schema

The application uses the following tables:

### Users Table
- `id` (VARCHAR, Primary Key, UUID)
- `name` (VARCHAR, NOT NULL)
- `email` (VARCHAR, UNIQUE, NOT NULL)
- `password` (VARCHAR, NOT NULL, hashed)
- `role` (ENUM: 'ADMIN', 'COACH', 'STUDENT')
- `createdAt` (DATETIME)
- `updatedAt` (DATETIME)

### Courses Table
- `id` (VARCHAR, Primary Key, UUID)
- `title` (VARCHAR, NOT NULL)
- `description` (TEXT, NOT NULL)
- `image` (VARCHAR, nullable)
- `creatorId` (VARCHAR, Foreign Key to users.id)
- `createdAt` (DATETIME)
- `updatedAt` (DATETIME)

### Relationships
- User → Course (One-to-Many): A user can create multiple courses
- Course → User (Many-to-One): Each course has one creator

## Migration from In-Memory Storage

This version replaces the previous in-memory storage with persistent MySQL database storage:

1. **Repository Layer**: Updated to use Prisma ORM instead of arrays
2. **Services**: Updated to handle async database operations
3. **Controllers**: Updated to await async service calls
4. **Tests**: Updated to work with real database (with automatic setup/teardown)

The API endpoints and functionality remain the same - only the data persistence layer has changed.