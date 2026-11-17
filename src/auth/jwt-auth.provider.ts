import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';

import { PrismaService } from '../prisma/prisma.service.js';

type AuthenticatedUser = {
  uuid: string;
  email: string;
  username: string;
  invoice_closing: number;
  invoice_due: number;
};

@Injectable()
export class JwtAuth extends JwtBearerProvider<AuthenticatedUser> {
  constructor(
    private readonly prisma: PrismaService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  validate({ sub }: JwtClaims) {
    if (!sub) {
      return null;
    }

    return this.prisma.user.findUnique({
      where: {
        uuid: sub,
      },
      select: {
        uuid: true,
        email: true,
        username: true,
        invoice_closing: true,
        invoice_due: true,
      },
    });
  }
}
