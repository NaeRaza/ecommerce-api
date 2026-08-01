const mockPrismaClient = function () {};
mockPrismaClient.prototype = {};

module.exports = {
  PrismaClient: mockPrismaClient,
  Role: {
    ADMIN: 'ADMIN',
    CLIENT: 'CLIENT',
    VISITOR: 'VISITOR',
  },
  OrderStatus: {
    PENDING: 'PENDING',
    CONFIRMED: 'CONFIRMED',
    SHIPPED: 'SHIPPED',
    DELIVERED: 'DELIVERED',
    CANCELLED: 'CANCELLED',
  },
};
