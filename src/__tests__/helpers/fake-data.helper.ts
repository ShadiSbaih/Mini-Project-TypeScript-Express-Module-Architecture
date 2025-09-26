import { Course } from '../../../module/courses/course.entity';
import { User } from '../../../module/users/user.entity';
import { UserRole } from '../../../shared/types/base.entity';
import { CreateCourseDTO, UpdateCourseDTO } from '../../../module/courses/course.dto';

/**
 * Generate fake user data
 */
export function generateFakeUser(role: UserRole = 'STUDENT'): Omit<User, 'id' | 'createdAt' | 'updatedAt'> {
  const randomId = Math.random().toString(36).substr(2, 9);
  return {
    name: `Test User ${randomId}`,
    email: `test${randomId}@example.com`,
    password: 'testpassword123',
    role,
  };
}

/**
 * Generate fake course data
 */
export function generateFakeCourse(creatorId?: string): Omit<Course, 'id' | 'createdAt' | 'updatedAt'> {
  const randomId = Math.random().toString(36).substr(2, 9);
  return {
    title: `Test Course ${randomId}`,
    description: `This is a detailed description for the test course ${randomId}. It contains enough characters to pass validation.`,
    image: `https://example.com/course-image-${randomId}.jpg`,
    creatorId: creatorId || `creator-${randomId}`,
  };
}

/**
 * Generate fake course creation DTO
 */
export function generateFakeCreateCourseDTO(): CreateCourseDTO {
  const randomId = Math.random().toString(36).substr(2, 9);
  return {
    title: `Test Course ${randomId}`,
    description: `This is a detailed description for the test course ${randomId}. It contains enough characters to pass validation.`,
  };
}

/**
 * Generate fake course update DTO
 */
export function generateFakeUpdateCourseDTO(): UpdateCourseDTO {
  const randomId = Math.random().toString(36).substr(2, 9);
  const fields: Partial<UpdateCourseDTO> = {};
  
  // Randomly include fields to test partial updates
  if (Math.random() > 0.5) {
    fields.title = `Updated Course ${randomId}`;
  }
  
  if (Math.random() > 0.5) {
    fields.description = `This is an updated detailed description for the test course ${randomId}. It contains enough characters to pass validation.`;
  }
  
  // Ensure at least one field is present
  if (Object.keys(fields).length === 0) {
    fields.title = `Updated Course ${randomId}`;
  }
  
  return fields;
}

/**
 * Generate multiple fake courses
 */
export function generateFakeCourses(count: number, creatorId?: string): Array<Omit<Course, 'id' | 'createdAt' | 'updatedAt'>> {
  return Array.from({ length: count }, () => generateFakeCourse(creatorId));
}

/**
 * Generate multiple fake users
 */
export function generateFakeUsers(count: number, role: UserRole = 'STUDENT'): Array<Omit<User, 'id' | 'createdAt' | 'updatedAt'>> {
  return Array.from({ length: count }, () => generateFakeUser(role));
}

/**
 * Generate invalid course data for testing validation
 */
export function generateInvalidCourseData() {
  return {
    invalidTitle: {
      title: '', // Too short
      description: 'This is a valid description that has enough characters to pass validation.',
    },
    invalidDescription: {
      title: 'Valid Course Title',
      description: 'short', // Too short
    },
    missingTitle: {
      description: 'This is a valid description that has enough characters to pass validation.',
    },
    missingDescription: {
      title: 'Valid Course Title',
    },
    emptyObject: {},
  };
}

/**
 * Seed data for consistent testing
 */
export const seedData = {
  courses: [
    {
      title: 'JavaScript Fundamentals',
      description: 'Learn the basics of JavaScript programming language including variables, functions, and control structures.',
    },
    {
      title: 'React for Beginners',
      description: 'Master React framework from scratch. Build modern web applications with components, state, and hooks.',
    },
    {
      title: 'Node.js Backend Development',
      description: 'Build scalable backend applications using Node.js, Express, and database integration patterns.',
    },
  ],
  users: [
    {
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: 'COACH' as UserRole,
    },
    {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      role: 'STUDENT' as UserRole,
    },
    {
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'ADMIN' as UserRole,
    },
  ],
};

/**
 * Database-aware test data creation functions
 */
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../../../shared/utils/password';

const prisma = new PrismaClient();

export async function createTestUsers() {
  const hashedPassword = await hashPassword('testpassword123');
  
  const admin = await prisma.user.create({
    data: {
      name: 'Test Admin',
      email: 'admin@test.com',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  const coach = await prisma.user.create({
    data: {
      name: 'Test Coach',
      email: 'coach@test.com',
      password: hashedPassword,
      role: 'COACH',
    },
  });

  const student = await prisma.user.create({
    data: {
      name: 'Test Student',
      email: 'student@test.com',
      password: hashedPassword,
      role: 'STUDENT',
    },
  });

  return { admin, coach, student };
}

export async function createTestCourses(users: { admin: any; coach: any; student: any }) {
  const courses = await Promise.all([
    prisma.course.create({
      data: {
        title: 'Test Course 1',
        description: 'This is a test course created by admin for testing purposes.',
        creatorId: users.admin.id,
      },
    }),
    prisma.course.create({
      data: {
        title: 'Test Course 2',
        description: 'This is a test course created by coach for testing purposes.',
        creatorId: users.coach.id,
      },
    }),
  ]);

  return courses;
}