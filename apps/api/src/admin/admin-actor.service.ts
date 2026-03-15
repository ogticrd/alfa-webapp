import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminActorService {
  constructor(private readonly prisma: PrismaService) {}

  async require(actorId?: string | null) {
    if (!actorId) {
      throw new BadRequestException('X-Admin-Actor-Id header is required');
    }

    const actor = await this.prisma.adminUser.findFirst({
      where: { id: actorId, isActive: true },
    });

    if (!actor) {
      throw new NotFoundException('Admin actor not found');
    }

    return actor;
  }

  async resolve(actorId?: string | null) {
    if (!actorId) {
      return null;
    }

    return this.prisma.adminUser.findFirst({
      where: { id: actorId, isActive: true },
    });
  }
}
