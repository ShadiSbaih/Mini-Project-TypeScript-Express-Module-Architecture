import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

const prisma = new PrismaClient();

export class TestDatabaseHelper {
  static async setupDatabase(): Promise<void> {
    try {
      // Apply database migrations
      console.log('Setting up test database...');
      execSync('npx prisma migrate deploy', { stdio: 'inherit' });
      
      // Clear all tables
      await this.clearDatabase();
      
      console.log('Test database setup complete');
    } catch (error) {
      console.error('Error setting up test database:', error);
      throw error;
    }
  }

  static async clearDatabase(): Promise<void> {
    // Delete all records in reverse order of dependencies
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();
  }

  static async teardownDatabase(): Promise<void> {
    try {
      await this.clearDatabase();
      await prisma.$disconnect();
      console.log('Test database teardown complete');
    } catch (error) {
      console.error('Error tearing down test database:', error);
      throw error;
    }
  }

  static async seedTestData(): Promise<{
    admin: any;
    coach: any;
    student: any;
    courses: any[];
  }> {
    // Import test data seeder
    const { createTestUsers, createTestCourses } = await import('./fake-data.helper');
    
    // Create test users
    const users = await createTestUsers();
    
    // Create test courses
    const courses = await createTestCourses(users);
    
    return {
      admin: users.admin,
      coach: users.coach,
      student: users.student,
      courses,
    };
  }
}

export { prisma as testPrisma };