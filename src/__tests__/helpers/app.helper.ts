import express, { Express } from 'express';
import request from 'supertest';
import path from 'path';
import { errorHandler, notFoundHandler } from '../../../shared/middlewares/error.middleware';
import authRoutes from '../../../module/auth/auth.routes';
import userRoutes from '../../../module/users/user.routes';
import courseRoutes from '../../../module/courses/course.routes';

/**
 * Creates and configures the Express app for testing
 */
export function createTestApp(): Express {
  const app = express();

  // Middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Serve static files from uploads directory
  app.use('/uploads', express.static(path.join(__dirname, '../../../uploads')));

  // Routes
  app.use('/auth', authRoutes);
  app.use('/users', userRoutes);
  app.use('/courses', courseRoutes);

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'OK',
      message: 'Express TypeScript API is running (Test Mode)',
      timestamp: new Date().toISOString(),
    });
  });

  // Error handling middleware
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

/**
 * Creates a Supertest instance for the test app
 */
export function createTestClient() {
  const app = createTestApp();
  return request(app);
}

/**
 * Helper class for managing test requests with authentication
 */
export class TestClient {
  private app: Express;
  private client: any;

  constructor() {
    this.app = createTestApp();
    this.client = request(this.app);
  }

  /**
   * Get the raw supertest client
   */
  getClient() {
    return this.client;
  }

  /**
   * Make authenticated requests with a Bearer token
   */
  authenticatedRequest(token: string) {
    return {
      get: (url: string) => this.client.get(url).set('Authorization', `Bearer ${token}`),
      post: (url: string) => this.client.post(url).set('Authorization', `Bearer ${token}`),
      put: (url: string) => this.client.put(url).set('Authorization', `Bearer ${token}`),
      delete: (url: string) => this.client.delete(url).set('Authorization', `Bearer ${token}`),
      patch: (url: string) => this.client.patch(url).set('Authorization', `Bearer ${token}`),
    };
  }

  /**
   * Make unauthenticated requests
   */
  unauthenticatedRequest() {
    return {
      get: (url: string) => this.client.get(url),
      post: (url: string) => this.client.post(url),
      put: (url: string) => this.client.put(url),
      delete: (url: string) => this.client.delete(url),
      patch: (url: string) => this.client.patch(url),
    };
  }
}