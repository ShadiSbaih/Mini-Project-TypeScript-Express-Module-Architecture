import { PrismaClient } from '@prisma/client';
import { BaseEntity } from '../types/base.entity';

// Interface that defines the contract for repository operations
export interface Repository<Type extends BaseEntity> {
  findAll(): Promise<Type[]>;
  findById(id: Type['id']): Promise<Type | null>;
  findOneBy(where: Partial<Type>): Promise<Type | null>;
  create(payload: Omit<Type, 'id' | 'createdAt' | 'updatedAt'>): Promise<Type>;
  update(id: Type['id'], payload: Partial<Omit<Type, 'id' | 'createdAt'>>): Promise<Type | null>;
  deleteById(id: Type['id']): Promise<boolean>;
}

// Base repository implementation with Prisma
export abstract class PrismaRepository<T extends BaseEntity> implements Repository<T> {
  protected prisma: PrismaClient;
  protected modelName: string;

  constructor(prisma: PrismaClient, modelName: string) {
    this.prisma = prisma;
    this.modelName = modelName;
  }

  // Abstract method to get the Prisma model delegate
  protected abstract getModel(): any;

  async findAll(): Promise<T[]> {
    const model = this.getModel();
    return await model.findMany();
  }

  async findById(id: T['id']): Promise<T | null> {
    const model = this.getModel();
    return await model.findUnique({
      where: { id },
    });
  }

  async findOneBy(where: Partial<T>): Promise<T | null> {
    const model = this.getModel();
    return await model.findFirst({
      where,
    });
  }

  async create(payload: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T> {
    const model = this.getModel();
    return await model.create({
      data: payload,
    });
  }

  async update(id: T['id'], payload: Partial<Omit<T, 'id' | 'createdAt'>>): Promise<T | null> {
    const model = this.getModel();
    try {
      return await model.update({
        where: { id },
        data: payload,
      });
    } catch (error) {
      // If record not found, return null
      return null;
    }
  }

  async deleteById(id: T['id']): Promise<boolean> {
    const model = this.getModel();
    try {
      await model.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      // If record not found, return false
      return false;
    }
  }

  // Helper method to find many with conditions
  async findMany(where?: Partial<T>): Promise<T[]> {
    const model = this.getModel();
    return await model.findMany({
      where,
    });
  }

  // Helper method to count records
  async count(where?: Partial<T>): Promise<number> {
    const model = this.getModel();
    return await model.count({
      where,
    });
  }
}