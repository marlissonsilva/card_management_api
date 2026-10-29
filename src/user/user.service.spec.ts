import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { PasswordService } from '../password/password.service.js';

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

  const mockPasswordService = {
    hash: vi.fn(),
    verify: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: PasswordService,
          useValue: mockPasswordService,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  const uuid = 'jdsrujifgywu9y438758';
  describe('create', () => {
    const dto = {
      email: 'fulano2@prisma.io',
      username: 'Fulano',
      password: 'Password78&',
      invoice_closing: 15,
      invoice_due: 22,
    };
    it('should successfully create a user', async () => {
      const expectedResult = {
        uuid: uuid,
        email: dto.email,
        username: dto.username,
        invoice_closing: dto.invoice_closing,
        invoice_due: dto.invoice_due,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.user.create.mockResolvedValue(expectedResult);
      mockPasswordService.hash.mockResolvedValue('hashed-password');

      const result = await service.create(dto);

      expect(result).toEqual(expectedResult);
      expect(mockPasswordService.hash).toHaveBeenCalledWith(dto.password);
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          ...dto,
          password: 'hashed-password',
        },
        select: {
          email: true,
          invoice_closing: true,
          invoice_due: true,
          username: true,
          uuid: true,
        },
      });
    });

    it('should trhow ConflitException if user already exists', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        uuid: 'jdsrujifgywu9y438758',
        email: dto.email,
        username: dto.username,
        password: 'hashed-password',
        invoice_closing: dto.invoice_closing,
        invoice_due: dto.invoice_due,
      });
      await expect(service.create(dto)).rejects.toThrow(ConflictException);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: {
          email: dto.email,
        },
      });
      expect(prisma.user.create).not.toHaveBeenCalled();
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
        select: {
          created_at: true,
          email: true,
          invoice_closing: true,
          invoice_due: true,
          updated_at: true,
          username: true,
          uuid: true,
        },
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
        select: {
          created_at: true,
          email: true,
          invoice_closing: true,
          invoice_due: true,
          updated_at: true,
          username: true,
          uuid: true,
        },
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
        select: {
          email: true,
          username: true,
          uuid: true,
        },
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
