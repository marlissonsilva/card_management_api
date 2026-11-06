import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service.js';
import { PasswordService } from '../password/password.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TokenService } from '@nestjs/authentication';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaService;

  const mockPrismaService = {
    user: {
      findUnique: vi.fn(),
    },
  };

  const mockPasswordService = {
    verify: vi.fn(),
  };

  const mockTokenService = {
    issue: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: PasswordService,
          useValue: mockPasswordService,
        },
        {
          provide: TokenService,
          useValue: mockTokenService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    const dto = {
      email: 'fulano2@prisma.io',
      password: 'Password78&',
    };

    const user = {
      uuid: 'user-123',
      email: dto.email,
      password: 'hashed-password',
    };

    it('should successfully login a user', async () => {
      const expectedResult = {
        accessToken:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJjYXJkX21hbmFnZW1lbnRfYXBpIiwiYXVkIjoiY2FyZF9tYW5hZ2VtZW50IiwianRpIjoibFpMOGtyaUdvQ0JvSWpfcGZsRTFUQSIsInN1YiI6ImNtdnExeGkxZjAwMDBneGNtMTR0bXR6N3MiLCJpYXQiOjE3OTM5MTU2MDcsImV4cCI6MTc5MzkxNjUwN30.nnOGxhqjjs9nwXykkieqhjoGcPm8SzXqmkoIXAs1LbM',
        refreshToken: 'GVn6IZ2R9s8tgXL0E4vr4071HrocPWyXCzBZhxh2zkQ',
        expiresIn: 900,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(user);
      mockPasswordService.verify.mockResolvedValue(true);
      mockTokenService.issue.mockResolvedValue(expectedResult);
      const result = await service.login(dto);
      expect(result).toEqual(expectedResult);
    });
    it('should throw UnauthorizedException if the user does not exist.', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if the password incorrect', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(user);
      mockPasswordService.verify.mockResolvedValue(false);
      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
      expect(mockPasswordService.verify).toHaveBeenCalledWith(
        user.password,
        dto.password,
      );
      expect(mockTokenService.issue).not.toHaveBeenCalled();
    });
  });

  describe('me', () => {
    it('should return user data', () => {
      const expectedResult = 'This action return data user';
      const result = service.me();
      expect(result).toEqual(expectedResult);
    });
  });

  describe('logout', () => {
    const dto = {
      email: 'fulano2@prisma.io',
      password: 'Password78&',
    };
    it('should successfuly logout the user', () => {
      const expectedResult = 'This action the logout';
      const result = service.logout(dto);
      expect(result).toEqual(expectedResult);
    });
  });
});
