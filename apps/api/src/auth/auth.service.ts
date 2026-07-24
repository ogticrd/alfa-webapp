import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const admin = await this.prisma.adminUser.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
    if (!admin || !admin.active) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const ok = await compare(password, admin.passwordHash);
    if (!ok) throw new UnauthorizedException('Credenciales inválidas');

    const token = await this.jwt.signAsync({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
    });
    return {
      token,
      admin: { id: admin.id, email: admin.email, name: admin.name },
    };
  }
}
