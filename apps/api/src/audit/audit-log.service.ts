import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type RecordAuditInput = {
  reportId?: string | null;
  resourceType?: string | null;
  resourceId?: string | null;
  action: string;
  actor?: string | null;
  payload: Prisma.InputJsonValue;
};

@Injectable()
export class AuditLogService {
  constructor(private readonly prisma: PrismaService) {}

  async record(input: RecordAuditInput) {
    await this.prisma.auditLog.create({
      data: {
        reportId: input.reportId ?? null,
        resourceType: input.resourceType ?? null,
        resourceId: input.resourceId ?? null,
        action: input.action,
        actor: input.actor ?? null,
        payload: input.payload,
      },
    });
  }

  async list(reportId?: string) {
    const logs = await this.prisma.auditLog.findMany({
      where: reportId ? { reportId } : undefined,
      orderBy: { createdAt: 'desc' },
    });

    return logs.map((log) => ({
      id: log.id,
      actor: log.actor,
      report_id: log.reportId,
      resource_type: log.resourceType,
      resource_id: log.resourceId,
      action: log.action,
      payload: log.payload,
      created_at: log.createdAt.toISOString(),
    }));
  }
}
