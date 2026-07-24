import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { createReadStream, existsSync } from 'fs';
import { AdminGuard, AdminPayload } from '../auth/admin.guard';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { AdminListQueryDto, CaseStateDto, RejectDto } from './dto';
import { ReportsService } from './reports.service';

type AdminRequest = Request & { admin: AdminPayload };

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminReportsController {
  constructor(
    private readonly reports: ReportsService,
    private readonly notifications: NotificationsService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('reports')
  list(@Query() query: AdminListQueryDto) {
    return this.reports.adminList(query);
  }

  @Get('reports/:id')
  detail(@Param('id') id: string) {
    return this.reports.adminDetail(id);
  }

  @Post('reports/:id/approve')
  approve(@Param('id') id: string, @Req() req: AdminRequest) {
    return this.reports.approve(id, req.admin.sub, req.admin.email);
  }

  @Post('reports/:id/reject')
  reject(
    @Param('id') id: string,
    @Body() dto: RejectDto,
    @Req() req: AdminRequest,
  ) {
    return this.reports.reject(id, req.admin.sub, req.admin.email, dto.reason);
  }

  @Post('reports/:id/case-state')
  caseState(
    @Param('id') id: string,
    @Body() dto: CaseStateDto,
    @Req() req: AdminRequest,
  ) {
    return this.reports.setCaseState(
      id,
      dto.caseState,
      req.admin.sub,
      req.admin.email,
    );
  }

  @Post('notifications/:notificationId/retry')
  async retryNotification(
    @Param('notificationId') notificationId: string,
    @Req() req: AdminRequest,
  ) {
    await this.notifications.retry(notificationId);
    await this.prisma.auditLog.create({
      data: {
        actorId: req.admin.sub,
        actorEmail: req.admin.email,
        action: 'REINTENTAR_NOTIFICACION',
        detail: { notificationId },
      },
    });
    return { ok: true };
  }

  // La evidencia jamás es pública: solo por aquí, autenticado (BR-01)
  @Get('reports/:id/evidence/:evidenceId')
  async evidence(
    @Param('id') id: string,
    @Param('evidenceId') evidenceId: string,
    @Res() res: Response,
  ) {
    const file = await this.reports.getEvidenceFile(id, evidenceId);
    if (!existsSync(file.storagePath)) {
      res.status(404).json({ message: 'Archivo no disponible en disco' });
      return;
    }
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(file.filename)}"`,
    );
    createReadStream(file.storagePath).pipe(res);
  }

  @Get('audit')
  async audit(
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '50',
  ) {
    const p = Math.max(1, Number(page) || 1);
    const ps = Math.min(100, Math.max(1, Number(pageSize) || 50));
    const [total, items] = await this.prisma.$transaction([
      this.prisma.auditLog.count(),
      this.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (p - 1) * ps,
        take: ps,
      }),
    ]);
    return { total, page: p, pageSize: ps, items };
  }
}
