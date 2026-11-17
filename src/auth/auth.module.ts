import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { PasswordModule } from '../password/password.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { JwtAuth } from './jwt-auth.provider.js';

@Module({
  imports: [PrismaModule, PasswordModule],
  controllers: [AuthController],
  providers: [AuthService, JwtAuth],
})
export class AuthModule {}
