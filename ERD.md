# Entity Relationship Diagram (ERD)

## Overview
This ERD represents the data models and relationships for the Mini Module Project TypeScript Express API with MySQL database integration using Prisma ORM.

## Entities

### 1. User Entity
**Table Name:** `users`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | VARCHAR(36) | PRIMARY KEY, NOT NULL | Unique identifier (UUID) |
| name | VARCHAR(255) | NOT NULL | User's full name |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User's email address |
| password | VARCHAR(255) | NOT NULL | Hashed password |
| role | ENUM('ADMIN', 'COACH', 'STUDENT') | NOT NULL, DEFAULT 'STUDENT' | User role |
| createdAt | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| updatedAt | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | Record update timestamp |

### 2. Course Entity
**Table Name:** `courses`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | VARCHAR(36) | PRIMARY KEY, NOT NULL | Unique identifier (UUID) |
| title | VARCHAR(255) | NOT NULL | Course title |
| description | TEXT | NOT NULL | Course description |
| image | VARCHAR(500) | NULL | Course image URL/path |
| creatorId | VARCHAR(36) | NOT NULL, FOREIGN KEY | References users(id) |
| createdAt | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| updatedAt | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | Record update timestamp |

## Relationships

### User → Course (One-to-Many)
- **Relationship Type:** One-to-Many
- **Description:** A user (creator) can create multiple courses, but each course has only one creator
- **Foreign Key:** `courses.creatorId` references `users.id`
- **Cardinality:** 1:N
- **Business Rule:** When a user is deleted, their courses should be handled according to business requirements (either cascade delete or reassign to another user)

## ERD Diagram

```
┌─────────────────────┐         ┌─────────────────────┐
│        User         │         │       Course        │
├─────────────────────┤         ├─────────────────────┤
│ id (PK)            │         │ id (PK)            │
│ name               │         │ title              │
│ email (UNIQUE)     │         │ description        │
│ password           │         │ image              │
│ role               │         │ creatorId (FK)     │
│ createdAt          │         │ createdAt          │
│ updatedAt          │         │ updatedAt          │
└─────────────────────┘         └─────────────────────┘
          │                               │
          │ 1                           N │
          └───────────────────────────────┘
                  "creates"
```

## Detailed Relationship Description

### User-Course Relationship
- **Type:** One-to-Many (1:N)
- **Description:** Each user can create multiple courses, establishing a creator-course relationship
- **Implementation:** 
  - Foreign key `creatorId` in the `courses` table references the `id` in the `users` table
  - Index on `creatorId` for performance optimization
  - Referential integrity maintained by database constraints

## Database Indexes (for Performance)

### Recommended Indexes:
1. **users.email** - UNIQUE index (already implied by UNIQUE constraint)
2. **courses.creatorId** - Regular index for JOIN operations
3. **courses.title** - Regular index for search operations
4. **users.role** - Regular index for role-based queries

## Future Considerations

### Potential Extensions:
1. **Course Enrollments** - Many-to-Many relationship between Users and Courses
2. **Course Categories** - One-to-Many relationship with Courses
3. **User Profiles** - One-to-One relationship with Users
4. **Course Materials/Lessons** - One-to-Many relationship with Courses
5. **User Sessions** - One-to-Many relationship with Users for authentication tracking

### Example Extended ERD (Future):
```
User ──(1:N)── Course ──(1:N)── Lesson
 │                │
(M:N)           (M:1)
 │                │
Enrollment    Category
```

## Data Integrity Rules

1. **Referential Integrity:** All foreign keys must reference valid primary keys
2. **Email Uniqueness:** Each user must have a unique email address
3. **Password Security:** Passwords must be hashed before storage
4. **Role Validation:** User roles must be one of the predefined ENUM values
5. **Timestamps:** Creation and update timestamps must be automatically managed

## Business Rules

1. **User Creation:** New users default to 'STUDENT' role unless specified otherwise
2. **Course Creation:** Only authenticated users can create courses
3. **Course Ownership:** Course creators have full control over their courses
4. **Data Deletion:** Implement soft delete for courses to maintain data integrity
5. **Authentication:** JWT tokens include user ID, email, and role for authorization