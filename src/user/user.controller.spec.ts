import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import * as argon2 from 'argon2';
import { NotFoundException } from '@nestjs/common';

describe('UserController', () => {
  let controller: UserController;
  let service: UserService;

  const mockUserService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: mockUserService }],
    }).compile();

    controller = module.get<UserController>(UserController);
    service = module.get<UserService>(UserService);
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  const uuid = 'jdsrujifgywu9y438758';
  describe('create', async () => {
    const HashPassword = await argon2.hash('Password78&');
    it('should successfully create a user', async () => {
      const dto = {
        email: 'fulano@prisma.io',
        username: 'Fulano',
        password: 'Password78&',
        invoice_closing: 15,
        invoice_due: 22,
      };
      const expectedResult = { uuid: uuid, ...dto };

      mockUserService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(dto);
      expect(result).toEqual(expectedResult);
      expect(service.create).toHaveBeenCalledWith(
        expect.objectContaining({
          ...dto,
          password: expect.any(String),
        }),
      );
    });
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      const expectedResult = [{ uuid: uuid, name: 'Test User' }];
      mockUserService.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll();
      expect(result).toEqual(expectedResult);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single user if found', async () => {
      const expectedResult = { uuid, username: 'Fulano' };
      mockUserService.findOne.mockResolvedValue(expectedResult);

      const result = await controller.findOne(uuid);
      expect(result).toEqual(expectedResult);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
    });

    it('should throw NotFoundException if user is not found', async () => {
      mockUserService.findOne.mockRejectedValue(
        new NotFoundException('rejected promise'),
      );
      await expect(controller.findOne(uuid)).rejects.toThrow(NotFoundException);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
    });
  });

  describe('update', () => {
    it('should successfully update a user', async () => {
      const dto = {
        email: 'fulano2@prisma.io',
        username: 'Fulano',
        password: 'Password78&',
        invoice_closing: 15,
        invoice_due: 22,
      };
      const expectedResult = { uuid, ...dto };

      mockUserService.update.mockResolvedValue(expectedResult);

      const result = await controller.update(uuid, dto);
      expect(result).toEqual(expectedResult);
      expect(service.update).toHaveBeenCalledWith(uuid, dto);
    });
  });

  describe('remove', () => {
    it('should successfully delete a user', async () => {
      const expectedResult = { uuid };

      mockUserService.remove.mockResolvedValue(expectedResult);

      const result = await controller.remove(uuid);
      expect(result).toEqual(expectedResult);
      expect(service.remove).toHaveBeenCalledWith(uuid);
    });
  });
});
