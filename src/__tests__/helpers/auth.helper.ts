import { generateToken } from '../../../shared/utils/jwt';
import { UserRole } from '../../../shared/types/base.entity';

export interface TestUser {
  id: string;
  email: string;
  role: UserRole;
  name: string;
}

/**
 * Generate a JWT token for testing purposes
 */
export function generateTestToken(user: TestUser): string {
  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  return generateToken(payload);
}

/**
 * Create test users with different roles
 */
export const testUsers = {
  admin: {
    id: 'test-admin-id',
    email: 'admin@test.com',
    role: 'ADMIN' as UserRole,
    name: 'Test Admin',
  },
  coach: {
    id: 'test-coach-id',
    email: 'coach@test.com',
    role: 'COACH' as UserRole,
    name: 'Test Coach',
  },
  student: {
    id: 'test-student-id',
    email: 'student@test.com',
    role: 'STUDENT' as UserRole,
    name: 'Test Student',
  },
  anotherCoach: {
    id: 'test-coach-2-id',
    email: 'coach2@test.com',
    role: 'COACH' as UserRole,
    name: 'Another Test Coach',
  },
} as const;

/**
 * Generate tokens for all test users
 */
export const testTokens = {
  admin: generateTestToken(testUsers.admin),
  coach: generateTestToken(testUsers.coach),
  student: generateTestToken(testUsers.student),
  anotherCoach: generateTestToken(testUsers.anotherCoach),
} as const;

/**
 * Helper to get a token for a specific role
 */
export function getTokenForRole(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return testTokens.admin;
    case 'COACH':
      return testTokens.coach;
    case 'STUDENT':
      return testTokens.student;
    default:
      throw new Error(`Unknown role: ${role}`);
  }
}

/**
 * Helper to get user data for a specific role
 */
export function getUserForRole(role: UserRole): TestUser {
  switch (role) {
    case 'ADMIN':
      return testUsers.admin;
    case 'COACH':
      return testUsers.coach;
    case 'STUDENT':
      return testUsers.student;
    default:
      throw new Error(`Unknown role: ${role}`);
  }
}