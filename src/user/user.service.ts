import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PasswordService } from '../password/password.service.js';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        email: createUserDto.email,
      },
    });
    const passwordHash = await this.passwordService.hash(
      createUserDto.password,
    );

    if (!user) {
      return this.prisma.user.create({
        data: { ...createUserDto, password: passwordHash },
        select: {
          uuid: true,
          username: true,
          email: true,
          invoice_closing: true,
          invoice_due: true,
        },
      });
    }
    throw new ConflictException({ message: 'Email já cadastrado!' });
  }

  findAll() {
    return this.prisma.user.findMany({
      select: {
        uuid: true,
        email: true,
        username: true,
        invoice_closing: true,
        invoice_due: true,
        created_at: true,
        updated_at: true,
      },
    });
  }

  async findOne(uuid: string) {
    const user = await this.prisma.user.findUnique({
      where: { uuid },
      select: {
        uuid: true,
        email: true,
        username: true,
        invoice_closing: true,
        invoice_due: true,
        created_at: true,
        updated_at: true,
      },
    });
    if (!user) {
      throw new NotFoundException({ message: 'Usuário não encontrado' });
    }
    return user;
  }

  async update(uuid: string, updateUserDto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { uuid },
    });
    if (!user) {
      throw new NotFoundException({ message: 'Usuário não encontrado' });
    }
    return this.prisma.user.update({
      where: { uuid },
      data: updateUserDto,
      select: {
        uuid: true,
        email: true,
        username: true,
        invoice_closing: true,
        invoice_due: true,
        created_at: true,
        updated_at: true,
      },
    });
  }

  async remove(uuid: string) {
    const user = await this.prisma.user.findUnique({
      where: { uuid },
    });
    if (!user) {
      throw new NotFoundException({ message: 'Usuário não encontrado' });
    }
    return this.prisma.user.delete({
      where: { uuid },
      select: {
        uuid: true,
        username: true,
        email: true,
      },
    });
  }
}
