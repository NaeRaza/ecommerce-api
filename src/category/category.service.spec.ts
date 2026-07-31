import { Test, TestingModule } from '@nestjs/testing';
import { CategoryService } from './category.service';
import { PrismaService } from 'src/prisma/prisma.service';

const mockPrismaService = {
  category: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
  },
};

describe('CategoryService', () => {
  let service: CategoryService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoryService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<CategoryService>(CategoryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // CategoryService.findAll()
  describe('findAll', () => {
    // 🔜 should return all categories
    it('should return all categories', async () => {
      mockPrismaService.category.findMany.mockResolvedValue([
        { id: 1, name: 'Smartphone' },
        { id: 2, name: 'Domotique' },
        { id: 3, name: 'Accessoire' },
      ]);

      const result = await service.findAll();

      expect(result).toHaveLength(3);
    });
  });

  // CategoryService.findOne()
  describe('findOne', () => {
    it('should throw error if category not found', async () => {
      mockPrismaService.category.findUnique.mockResolvedValue(null);

      await expect(service.findOne(1)).rejects.toThrow('Category not found');
    });

    it('should return a category', async () => {
      mockPrismaService.category.findUnique.mockResolvedValue({
        id: 1,
        name: 'Smartphone',
      });

      const result = await service.findOne(1);

      expect(result).toEqual({ id: 1, name: 'Smartphone' });
    });
  });

  // CategoryService.create()
  describe('create', () => {
    it('should create a category', async () => {
      mockPrismaService.category.create.mockResolvedValue({
        name: 'Smartphone',
      });

      const result = await service.create('Smartphone');

      expect(result).toEqual({ name: 'Smartphone' });
    });
  });

  // CategoryService.delete()
  describe('delete', () => {
    it('should delete a category', async () => {
      mockPrismaService.category.findUnique.mockResolvedValue({
        id: 1,
      });

      await service.delete(1);

      expect(mockPrismaService.category.delete).toHaveBeenCalled();
    });
  });
});
