import { Injectable, UnauthorizedException } from '@nestjs/common';
import { SignInDto, signOutDto } from './dto/auth.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PasswordService } from '../password/password.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
  ) {}

  async login(signInDto: SignInDto) {
    const { email, password } = signInDto;
    const user = await this.prisma.user.findUnique({
      where: {
        email: email,
      },
    });
    if (!user) {
      throw new UnauthorizedException({ message: 'Credenciais inválidas' });
    }
    const passwordMatch = await this.passwordService.verify(
      user.password,
      password,
    );
    if (!passwordMatch) {
      throw new UnauthorizedException({ message: 'Credenciais inválidas' });
    }
    return true;
  }

  me() {
    return `This action return data user`;
  }

  logout(signOutDto: signOutDto) {
    return `This action the logout`;
  }
}
