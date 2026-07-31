import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';
import { OrderStatus } from 'generated/prisma/enums';

const mockPrismaService = {
  order: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  product: {
    findMany: jest.fn(),
  },
};

const mockMailService = {
  sendOrderConfirmed: jest.fn(),
};

describe('OrdersService', () => {
  let service: OrdersService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: MailService, useValue: mockMailService },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // OrdersService.create()
  describe('create', () => {
    it('should throw error if product not found', async () => {
      mockPrismaService.product.findMany.mockResolvedValue([]);

      await expect(
        service.create('fake_user_id', [{ productId: 999, quantity: 1 }]),
      ).rejects.toThrow('Product not found');
    });

    // 🔜 should create an order

    it('should create an order', async () => {
      mockPrismaService.product.findMany.mockResolvedValue([
        { id: 1, name: 'Samsung A12', price: 90, categoryId: 1 },
      ]);

      mockPrismaService.order.create.mockResolvedValue({
        userId: 'user_id',
        items: [{ productId: 1, quantity: 1 }],
      });

      const result = await service.create('user_id', [
        { productId: 1, quantity: 1 },
      ]);

      expect(result).toEqual({
        userId: 'user_id',
        items: [{ productId: 1, quantity: 1 }],
      });
    });
  });

  // OrdersService.findAll()
  describe('findAll', () => {
    it('should return all orders for a user', async () => {
      mockPrismaService.order.findMany.mockResolvedValue([
        {
          id: 'order_id',
          status: 'PENDING',
          userId: 'user_id',
          orderItem: [],
        },
      ]);

      await service.findAll('user_id');

      expect(mockPrismaService.order.findMany).toHaveBeenCalled();
    });
  });

  // OrdersService.findOne()
  describe('findOne', () => {
    it('should return an order with total', async () => {
      mockPrismaService.order.findUnique.mockResolvedValue({
        id: 'order_id',
        orderItem: [
          { id: 1, orderId: 'order_id', productId: 1, quantity: 2, price: 90 },
        ],
      });

      const result = await service.findOne('order_id');

      expect(result).toHaveProperty('total');
      expect(result.total).toBe(180);
    });
  });

  // OrdersService.updateStatus()
  describe('updateStatus', () => {
    it('should send email when status is CONFIRMED', async () => {
      mockPrismaService.order.update.mockResolvedValue({
        id: 'order_id',
        status: 'CONFIRMED',
        userId: 'user_id',
        user: {
          email: 'nae@gmail.com',
          password: 'hash_password',
          role: 'CLIENT',
        },
      });

      await service.updateStatus('order_id', OrderStatus.CONFIRMED);

      expect(mockMailService.sendOrderConfirmed).toHaveBeenCalled();
    });

    it('should update order status', async () => {
      mockPrismaService.order.update.mockResolvedValue({
        id: 'order_id',
        status: 'PENDING',
        userId: 'user_id',
        user: {
          email: 'nae@gmail.com',
          password: 'hash_password',
          role: 'CLIENT',
        },
      });

      await service.updateStatus('order_id', OrderStatus.PENDING);

      expect(mockPrismaService.order.update).toHaveBeenCalled();
      expect(mockMailService.sendOrderConfirmed).not.toHaveBeenCalled();
    });
  });
});
