import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { MailService } from 'src/mail/mail.service';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// Faux PrismaService
const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    findFirst: jest.fn(),
  },
};

// Faux JwtService
const mockJwtService = {
  sign: jest.fn(),
  verify: jest.fn(),
};

// Faux MailService
const mockMailService = {
  sendWelcome: jest.fn(),
  sendResetPassword: jest.fn(),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: MailService, useValue: mockMailService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // AuthService.register()
  describe('register', () => {
    it('should create a user', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null); // email pas encore utilisé
      mockPrismaService.user.create.mockResolvedValue({
        id: '1',
        name: 'Naé',
        email: 'nae@gmail.com',
        password: 'hashedPassword',
        resetToken: null,
        resetTokenExpiry: null,
        refreshToken: null,
        role: 'CLIENT',
      });

      // Act — appelle la méthode
      const result = await service.register(
        'Naé',
        'nae@gmail.com',
        'password123',
      );

      // Assert — vérifie le résultat
      expect(result.email).toBe('nae@gmail.com');
      expect(result.name).toBe('Naé');
      expect(result).not.toHaveProperty('password'); // password caché
    });

    it('should throw error when email already exists', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: '1',
        email: 'nae@gmail.com',
      });

      await expect(
        service.register('Naé', 'nae@gmail.com', 'password123'),
      ).rejects.toThrow('Email already exists');
    });
  });

  // AuthService.login()
  describe('login', () => {
    it('should return invalid email', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login('nae@gmail.com', 'password123'),
      ).rejects.toThrow('Invalid email');
    });

    it('should return invalid password', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: '1',
        password: 'hashedPassword',
      });

      await expect(
        service.login('nae@gmail.com', 'wrongpass123'),
      ).rejects.toThrow('Invalid password');
    });

    it('should return tokens', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: '1',
        email: 'nae@gmail.com',
        password: hashedPassword,
        role: 'CLIENT',
      });

      mockJwtService.sign
        .mockReturnValueOnce('refresh_token_fake')
        .mockReturnValueOnce('access_token_fake');

      const result = await service.login('nae@gmail.com', 'password123');

      expect(result).toHaveProperty('refresh_token');
      expect(result).toHaveProperty('access_token');
    });
  });

  // AuthService.forgotPassword()
  describe('forgotPassword', () => {
    it('should throw error if email not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.forgotPassword('nae@gmail.com')).rejects.toThrow(
        'Invalid email',
      );
    });

    it('should send reset password email', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: '1',
        email: 'nae@gmail.com',
      });

      mockPrismaService.user.update.mockResolvedValue({});

      await service.forgotPassword('nae@gmail.com');

      expect(mockMailService.sendResetPassword).toHaveBeenCalled();
    });
  });

  // AuthService.resetPassword()
  describe('resetPassword', () => {
    it('should throw error if token invalid', async () => {
      mockPrismaService.user.findFirst.mockResolvedValue(null);

      await expect(
        service.resetPassword('invalid_token', 'newPassword123'),
      ).rejects.toThrow('Invalid token');
    });

    it('should throw error if token expired', async () => {
      mockPrismaService.user.findFirst.mockResolvedValue({
        resetTokenExpiry: new Date('2020-01-01'),
      });

      await expect(
        service.resetPassword('expiry_token', 'newPassword123'),
      ).rejects.toThrow('Token expired');
    });

    it('should reset password successfully', async () => {
      mockPrismaService.user.findFirst.mockResolvedValue({
        resetTokenExpiry: new Date('2060-01-01'),
      });

      mockPrismaService.user.update.mockResolvedValue({});

      await service.resetPassword('valid_token', 'newPassword123');

      expect(mockPrismaService.user.update).toHaveBeenCalled();
    });
  });

  // AuthService.refresh()
  describe('refresh', () => {
    it('should throw error if token is invalid', async () => {
      mockJwtService.verify.mockImplementation(() => {
        throw new Error('invalid token');
      });

      await expect(service.refresh('invalid_refresh_token')).rejects.toThrow(
        'Invalid refresh token',
      );
    });

    it('should throw error if user not found', async () => {
      mockJwtService.verify.mockReturnValue({
        sub: 'user_id',
      });

      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.refresh('any_token')).rejects.toThrow(
        'Invalid token',
      );
    });

    it('should throw error if no refresh token in DB', async () => {
      mockJwtService.verify.mockReturnValue({
        sub: 'user_id',
      });

      mockPrismaService.user.findUnique.mockResolvedValue({
        refreshToken: null,
      });

      await expect(service.refresh('any_token')).rejects.toThrow(
        'Invalid token',
      );
    });

    it("should throw error if token doesn't match", async () => {
      mockJwtService.verify.mockReturnValue({
        sub: 'user_id',
      });

      mockPrismaService.user.findUnique.mockResolvedValue({
        refreshToken: 'hashed_refresh_token',
      });

      await expect(service.refresh('valid_token')).rejects.toThrow(
        'Invalid refresh token',
      );
    });

    it('should return new access token', async () => {
      const refreshToken = 'valid_token';
      const hashedToken = await bcrypt.hash(refreshToken, 10);

      mockPrismaService.user.findUnique.mockResolvedValue({
        refreshToken: hashedToken,
        email: 'nae@gmail.com',
        role: 'CLIENT',
      });

      const result = await service.refresh('valid_token');

      mockJwtService.verify.mockReturnValue({ sub: 'user_id' });
      mockJwtService.sign.mockReturnValue('new_access_token');

      expect(result).toHaveProperty('access_token');
    });
  });
  describe('logout', () => {
    it('should clear refresh token', async () => {
      mockPrismaService.user.update.mockResolvedValue({
        refreshToken: null,
      });

      await service.logout('1');

      expect(mockPrismaService.user.update).toHaveBeenCalled();
    });
  });
});
