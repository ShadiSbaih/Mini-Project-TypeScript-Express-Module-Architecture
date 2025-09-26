import { PrismaRepository } from '../../shared/repository/prisma.repository';
import { prisma } from '../../shared/utils/prisma';
import { User } from './user.entity';
import { UserRole } from '../../shared/types/base.entity';

export class UserRepository extends PrismaRepository<User> {
  constructor() {
    super(prisma, 'user');
  }

  protected getModel() {
    return this.prisma.user;
  }

  // User-specific methods
  async findByEmail(email: string): Promise<User | null> {
    return await this.findOneBy({ email });
  }

  async findByRole(role: UserRole): Promise<User[]> {
    return await this.findMany({ role });
  }

  // Find user with courses
  async findByIdWithCourses(id: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { id },
      include: {
        courses: true,
      },
    }) as User | null;
  }

  // Check if email exists (useful for registration)
  async emailExists(email: string): Promise<boolean> {
    const count = await this.prisma.user.count({
      where: { email },
    });
    return count > 0;
  }
}

// Export a singleton instance
export const userRepository = new UserRepository();
