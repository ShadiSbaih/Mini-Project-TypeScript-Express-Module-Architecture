import { userRepository } from '../../module/users/user.repository';
import { hashPassword } from './password';

export const createDefaultAdmin = async (): Promise<void> => {
  const adminEmail = 'admin@no.com';
  
  try {
    // Check if admin already exists
    const existingAdmin = await userRepository.findByEmail(adminEmail);
    if (existingAdmin) {
      return;
    }

    // Create default admin
    const hashedPassword = await hashPassword('admin123');
    
    await userRepository.create({
      name: 'System Administrator',
      email: adminEmail,
      password: hashedPassword,
      role: 'ADMIN',
    });
    
    console.log('✅ Default admin user created successfully');
  } catch (error) {
    console.error('❌ Error creating default admin user:', error);
  }
};