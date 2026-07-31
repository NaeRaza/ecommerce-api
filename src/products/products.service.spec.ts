import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { PrismaService } from 'src/prisma/prisma.service';

const mockPrismaService = {
  product: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
};

describe('ProductsService', () => {
  let service: ProductsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ProductsService.findAll()
  describe('findAll', () => {
    it('should return paginated products', async () => {
      mockPrismaService.product.findMany.mockResolvedValue([
        { id: 1, name: 'Samsung A12', price: 90, categoryId: 1 },
        { id: 2, name: 'iPhone 15', price: 999, categoryId: 1 },
        { id: 3, name: 'Samsung S24', price: 850, categoryId: 1 },
      ]);

      mockPrismaService.product.count.mockResolvedValue(3);

      const result = await service.findAll({});

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('total');
      expect(result).toHaveProperty('page');
      expect(result).toHaveProperty('limit');
      expect(result).toHaveProperty('totalPages');
    });
  });

  // ProductsService.findOne()
  describe('findOne', () => {
    it('should throw error if product not found', async () => {
      mockPrismaService.product.findUnique.mockResolvedValue(null);

      await expect(service.findOne(1)).rejects.toThrow('Product not found');
    });

    it('should return a product', async () => {
      mockPrismaService.product.findUnique.mockResolvedValue({
        id: 1,
        name: 'Samsung A12',
        price: 90,
        categoryId: 1,
      });

      const result = await service.findOne(1);

      expect(result).toEqual({
        id: 1,
        name: 'Samsung A12',
        price: 90,
        categoryId: 1,
      });
    });
  });

  // ProductsService.create()
  describe('create', () => {
    it('should create a product', async () => {
      mockPrismaService.product.create.mockResolvedValue({
        id: 1,
        name: 'Samsung A12',
        price: 90,
        categoryId: 1,
      });

      const result = await service.create('Samsung A12', 90, 1);

      expect(result).toEqual({
        id: 1,
        name: 'Samsung A12',
        price: 90,
        categoryId: 1,
      });
    });
  });

  // ProductsService.update()
  describe('update', () => {
    it('should update a product', async () => {
      mockPrismaService.product.update.mockResolvedValue({
        id: 1,
        name: 'Samsung A54',
      });

      await service.update(1, 'Samsung A54');

      expect(mockPrismaService.product.update).toHaveBeenCalled();
    });
  });

  // ProductsService.remove()
  describe('remove', () => {
    it('should remove a product', async () => {
      mockPrismaService.product.delete.mockResolvedValue({ id: 1 });

      await service.remove(1);

      expect(mockPrismaService.product.delete).toHaveBeenCalled();
    });
  });
});
