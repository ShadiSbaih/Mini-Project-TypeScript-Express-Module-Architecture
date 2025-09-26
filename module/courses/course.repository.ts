import { PrismaRepository } from '../../shared/repository/prisma.repository';
import { prisma } from '../../shared/utils/prisma';
import { Course } from './course.entity';

export class CourseRepository extends PrismaRepository<Course> {
  constructor() {
    super(prisma, 'course');
  }

  protected getModel() {
    return this.prisma.course;
  }

  // Course-specific methods
  async findByCreatorId(creatorId: string): Promise<Course[]> {
    return await this.findMany({ creatorId });
  }

  async findByTitle(title: string): Promise<Course | null> {
    return await this.prisma.course.findFirst({
      where: {
        title: {
          contains: title,
        },
      },
    }) as Course | null;
  }

  async searchCourses(searchTerm: string): Promise<Course[]> {
    return await this.prisma.course.findMany({
      where: {
        OR: [
          {
            title: {
              contains: searchTerm,
            },
          },
          {
            description: {
              contains: searchTerm,
            },
          },
        ],
      },
    }) as Course[];
  }

  // Find course with creator information
  async findByIdWithCreator(id: string): Promise<Course | null> {
    return await this.prisma.course.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    }) as Course | null;
  }

  // Get courses with creator information
  async findAllWithCreator(): Promise<Course[]> {
    return await this.prisma.course.findMany({
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    }) as Course[];
  }
}

// Export a singleton instance
export const courseRepository = new CourseRepository();
