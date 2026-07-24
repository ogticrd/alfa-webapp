import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { Prisma } from '@prisma/client';
import { AdminGuard, AdminPayload } from '../auth/admin.guard';
import { PrismaService } from '../prisma/prisma.service';

type AdminRequest = Request & { admin: AdminPayload };

// Bandejas del backoffice para los formularios públicos del portal:
// preguntas de FAQ y recomendaciones de instituciones.
@Controller('admin/inbox')
@UseGuards(AdminGuard)
export class AdminInboxController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('contact-messages')
  contactMessages() {
    return this.prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  @Post('contact-messages/:id/resolve')
  async resolveMessage(@Param('id') id: string, @Req() req: AdminRequest) {
    const found = await this.prisma.contactMessage.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!found) throw new NotFoundException('Mensaje no encontrado');
    const updated = await this.prisma.contactMessage.update({
      where: { id },
      data: { status: 'RESUELTA' },
    });
    await this.audit(req, 'RESOLVER_MENSAJE_CONTACTO', { id });
    return updated;
  }

  @Get('institution-suggestions')
  suggestions() {
    return this.prisma.institutionSuggestion.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  @Post('institution-suggestions/:id/resolve')
  async resolveSuggestion(@Param('id') id: string, @Req() req: AdminRequest) {
    const found = await this.prisma.institutionSuggestion.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!found) throw new NotFoundException('Sugerencia no encontrada');
    const updated = await this.prisma.institutionSuggestion.update({
      where: { id },
      data: { status: 'RESUELTA' },
    });
    await this.audit(req, 'RESOLVER_SUGERENCIA_INSTITUCION', { id });
    return updated;
  }

  private audit(
    req: AdminRequest,
    action: string,
    detail: Record<string, unknown>,
  ) {
    return this.prisma.auditLog.create({
      data: {
        actorId: req.admin.sub,
        actorEmail: req.admin.email,
        action,
        detail: detail as Prisma.InputJsonValue,
      },
    });
  }
}
