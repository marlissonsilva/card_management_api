import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        email: createUserDto.email,
      },
    });

    if (!user) {
      return this.prisma.user.create({ data: createUserDto });
    }

    throw new ConflictException({ message: 'Email já cadastrado!' });
  }

  findAll() {
    return this.prisma.user.findMany();
  }

  async findOne(uuid: string) {
    const user = await this.prisma.user.findUnique({ where: { uuid } });
    if (!user) {
      throw new NotFoundException({ message: 'Usuário não encontrado' });
    }
    return user;
  }

  async update(uuid: string, updateUserDto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({ where: { uuid } });
    if (!user) {
      throw new NotFoundException({ message: 'Usuário não encontrado' });
    }
    return this.prisma.user.update({
      where: { uuid },
      data: updateUserDto,
    });
  }

  async remove(uuid: string) {
    const user = await this.prisma.user.findUnique({ where: { uuid } });
    if (!user) {
      throw new NotFoundException({ message: 'Usuário não encontrado' });
    }
    return this.prisma.user.delete({ where: { uuid } });
  }
}
