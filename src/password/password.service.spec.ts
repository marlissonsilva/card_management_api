import { Test, TestingModule } from '@nestjs/testing';
import { PasswordService } from './password.service.js';
import * as argon2 from 'argon2';

describe('PasswordService', () => {
  let service: PasswordService;
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [PasswordService],
    }).compile();

    service = module.get<PasswordService>(PasswordService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('hash', () => {
    it('should generate a password hash', async () => {
      const password = 'password930#';
      const hash = await service.hash(password);
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(await argon2.verify(hash, password)).toBe(true);
      expect(hash).toEqual(expect.any(String));
    });
  });

  describe('verify', () => {
    it('should return true when password is incorrect', async () => {
      const password = 'password930#';
      const hash = await service.hash(password);
      const result = await service.verify(hash, password);
      expect(result).toBe(true);
    });

    it('should return true when password is correct', async () => {
      const password = 'password930#';
      const hash = await service.hash(password);
      const result = await service.verify(hash, 'password');
      expect(result).toBe(false);
    });
  });
});
