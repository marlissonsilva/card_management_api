import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { PasswordModule } from './password/password.module.js';
import { AuthenticationModule } from '@nestjs/authentication';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      globalGuard: true,
      useFactory: (configService: ConfigService) => ({
        accessToken: {
          key: configService.getOrThrow<string>('JWT_SECRET')!,
          issuer: 'card_management_api',
          audience: 'card_management',
          ttl: '15m',
        },
      }),
    }),
    UserModule,
    PrismaModule,
    AuthModule,
    PasswordModule,
  ],
})
export class AppModule {}
