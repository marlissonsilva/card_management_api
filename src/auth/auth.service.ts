import { Injectable } from '@nestjs/common';
import { SignInDto, signOutDto } from './dto/auth.dto.js';

@Injectable()
export class AuthService {
  login(signInDto: SignInDto) {
    return 'This action login';
  }

  me() {
    return `This action return data user`;
  }

  logout(signOutDto: signOutDto) {
    return `This action the logout`;
  }
}
