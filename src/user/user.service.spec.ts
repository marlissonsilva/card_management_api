import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotFoundException } from '@nestjs/common';
import * as argon2 from 'argon2';

describe('UserService', () => {
  let service: UserService;
  let prisma: PrismaService;

  const mockPrismaService = {
    user: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    prisma = module.get<PrismaService>(PrismaService);

    vi.resetAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  const uuid = 'jdsrujifgywu9y438758';
  describe('create', async () => {
    const HashPassword = await argon2.hash('Password78&');
    it('should successfully create a user', async () => {
      const dto = {
        email: 'fulano2@prisma.io',
        username: 'Fulano',
        password: HashPassword,
        invoice_closing: 15,
        invoice_due: 22,
      };
      const expectedResult = { uuid: uuid, ...dto };

      mockPrismaService.user.create.mockResolvedValue(expectedResult);

      const result = await service.create(dto);
      expect(result).toEqual(expectedResult);
      expect(prisma.user.create).toHaveBeenCalledWith({ data: dto });
    });
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      const expectedResult = [{ uuid: uuid, name: 'Test User' }];
      mockPrismaService.user.findMany.mockResolvedValue(expectedResult);

      const result = await service.findAll();
      expect(result).toEqual(expectedResult);
      expect(prisma.user.findMany).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single user if found', async () => {
      const expectedResult = { uuid: uuid, name: 'Test User' };
      mockPrismaService.user.findUnique.mockResolvedValue(expectedResult);

      const result = await service.findOne(uuid);
      expect(result).toEqual(expectedResult);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { uuid: uuid },
      });
    });

    it('should throw NotFoundException if user is not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      await expect(service.findOne('23649236')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const dto = {
      email: 'fulano2@prisma.io',
      username: 'Fulano',
      password: 'Password78&',
      invoice_closing: 15,
      invoice_due: 22,
    };
    it('should successfully update a user', async () => {
      const expectedResult = { uuid: uuid, ...dto };

      mockPrismaService.user.findUnique.mockResolvedValue({
        uuid,
        email: 'fulano2@prisma.io',
        username: 'Fulano',
        password: 'Password78&',
        invoice_closing: 15,
        invoice_due: 22,
      });

      mockPrismaService.user.update.mockResolvedValue(expectedResult);

      const result = await service.update(uuid, dto);
      expect(result).toEqual(expectedResult);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { uuid },
        data: dto,
      });
    });

    it('should throw NotFoundException if user is not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      await expect(service.update('23649236', dto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should successfully delete a user', async () => {
      const expectedResult = { uuid };

      mockPrismaService.user.findUnique.mockResolvedValue({
        uuid,
        email: 'fulano2@prisma.io',
        username: 'Fulano',
        password: 'Password78&',
        invoice_closing: 15,
        invoice_due: 22,
      });

      mockPrismaService.user.delete.mockResolvedValue(expectedResult);

      const result = await service.remove(uuid);
      expect(result).toEqual(expectedResult);
      expect(prisma.user.delete).toHaveBeenCalledWith({
        where: { uuid },
      });
    });

    it('should throw NotFoundException if user is not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      await expect(service.remove('23649236')).rejects.toThrow(
        NotFoundException,
      );
      expect(mockPrismaService.user.delete).not.toHaveBeenCalled();
    });
  });
});
