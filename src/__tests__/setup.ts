// Global test setup
import dotenv from 'dotenv';
import { TestDatabaseHelper } from './helpers/database.helper';

// Load test environment variables
dotenv.config({ path: '.env.test' });

// Fallback to regular .env if .env.test doesn't exist
if (!process.env.JWT_SECRET) {
  dotenv.config();
}

// Set default test environment variables
(process.env as any).NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
process.env.PORT = process.env.PORT || '3001';

// Global test hooks
beforeAll(async () => {
  await TestDatabaseHelper.setupDatabase();
});

afterAll(async () => {
  await TestDatabaseHelper.teardownDatabase();
});

// Clear database before each test suite
beforeEach(async () => {
  await TestDatabaseHelper.clearDatabase();
});