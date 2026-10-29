import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class SignInDto {
  @IsEmail()
  email: string;
  @IsString()
  password: string;
}

export class signOutDto {
  @IsEmail()
  email: string;
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;
}
