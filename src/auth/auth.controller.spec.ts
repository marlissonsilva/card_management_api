import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let service: AuthService;

  const mockAuthService = {
    login: vi.fn(),
    me: vi.fn(),
    logout: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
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
      mockAuthService.login.mockResolvedValue(expectedResult);
      const result = await controller.login(dto);
      expect(mockAuthService.login).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expectedResult);
    });

    it('should propagate an authentication error', async () => {
      mockAuthService.login.mockRejectedValue(new UnauthorizedException());
      await expect(controller.login(dto)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('me', () => {
    it('should return user data', () => {
      const expectedResult = 'This action return data user';
      mockAuthService.me.mockReturnValue(expectedResult);
      const result = controller.me();
      expect(mockAuthService.me).toHaveBeenCalledWith();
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
      mockAuthService.logout.mockReturnValue(expectedResult);
      const result = controller.logout(dto);
      expect(result).toEqual(expectedResult);
    });
  });
});
