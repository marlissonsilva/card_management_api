import { Controller, Get, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { SignInDto, signOutDto } from './dto/auth.dto.js';
import { CurrentUser, Public } from '@nestjs/authentication';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('/sign-in')
  login(@Body() signInDto: SignInDto) {
    return this.authService.login(signInDto);
  }

  @Get('/me')
  me(@CurrentUser() user: any) {
    return this.authService.me();
  }

  @Post('/sign-out')
  logout(@CurrentUser() user: any, @Body() signOutDto: signOutDto) {
    return this.authService.logout(signOutDto);
  }
}
