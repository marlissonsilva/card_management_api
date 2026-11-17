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

    it('should successfully login a user', async () => {
      const expectedResult = {
        accessToken:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.KMUFsIDTnFmyG3nMiGM6H9FNFUROf3wh7SmqJp-QV30',
        refreshToken: 'I6MTUxNjIzOTAyMn0.KMUFsIDTnFmyG3nMiGM6H9FN',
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
    const user = {
      uuid: 'user-123',
      email: 'username@email.com',
      password: 'hashed-password',
    };
    it('should return user data', async () => {
      const expectedResult = {
        uuid: 'user-123',
        email: 'username@email.com',
        password: 'hashed-password',
      };
      mockAuthService.me.mockReturnValue(expectedResult);
      const result = await controller.me(user);
      expect(mockAuthService.me).toHaveBeenCalledWith();
      expect(result).toEqual(expectedResult);
    });
  });

  describe('logout', () => {
    const dto = {
      email: 'fulano2@prisma.io',
      password: 'Password78&',
    };

    const user = {
      uuid: 'user-123',
      email: dto.email,
      password: 'hashed-password',
    };
    it('should successfuly logout the user', () => {
      const expectedResult = 'This action the logout';
      mockAuthService.logout.mockReturnValue(expectedResult);
      const result = controller.logout(user, dto);
      expect(result).toEqual(expectedResult);
    });
  });
});
