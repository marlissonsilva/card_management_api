import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module.js';
import { UserController } from './user/user.controller.js';
import { UserService } from './user/user.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { PrismaService } from './prisma/prisma.service.js';
import { AuthModule } from './auth/auth.module.js';
import { PasswordModule } from './password/password.module.js';
import { PasswordService } from './password/password.service.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    UserModule,
    PrismaModule,
    AuthModule,
    PasswordModule,
  ],
  controllers: [UserController],
  providers: [PrismaService, UserService, PasswordService],
})
export class AppModule {}
