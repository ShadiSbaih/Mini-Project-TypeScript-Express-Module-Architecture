import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import { errorHandler, notFoundHandler } from './shared/middlewares/error.middleware';
import { createDefaultAdmin } from './shared/utils/seed.data';
import { ensureUploadsDirectory } from './shared/utils/file.utils';
import { prisma } from './shared/utils/prisma';
import authRoutes from './module/auth/auth.routes';
import userRoutes from './module/users/user.routes';
import courseRoutes from './module/courses/course.routes';
import { getEnvOrThrow } from './shared/utils/Env';

const app = express();
const PORT = getEnvOrThrow('PORT');

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/courses', courseRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Express TypeScript API is running',
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
app.listen(parseInt(PORT), async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✅ Database connected successfully');
    
    // Ensure uploads directory exists
    await ensureUploadsDirectory();
    
    // Create default admin user
    await createDefaultAdmin();
    console.log('👤 Default admin user setup complete: admin@no.com / admin123');
    
  } catch (error) {
    console.error('❌ Error during server startup:', error);
    console.error('📋 Please check:');
    console.error('   - MySQL server is running');
    console.error('   - Database exists');
    console.error('   - DATABASE_URL is correct in .env file');
    console.error('   - Run: npx prisma migrate dev');
  }
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

export default app;