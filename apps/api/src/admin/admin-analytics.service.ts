import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { isCaseOverdue } from './admin-helpers';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';

function csvEscape(value: unknown) {
  const text =
    value === null || value === undefined
      ? ''
      : typeof value === 'string'
        ? value
        : typeof value === 'number' ||
            typeof value === 'boolean' ||
            typeof value === 'bigint'
          ? String(value)
          : JSON.stringify(value);
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

@Injectable()
export class AdminAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async overview(query: AnalyticsQueryDto) {
    const where = this.buildWhere(query);
    const [reports, communications, audits] = await Promise.all([
      this.prisma.report.findMany({
        where,
        include: {
          currentArea: true,
          currentOwner: true,
          evidence: {
            include: {
              review: true,
            },
          },
        },
      }),
      this.prisma.caseCommunication.findMany({
        where: {
          report: where,
        },
      }),
      this.prisma.auditLog.findMany({
        where: {
          report: where,
        },
      }),
    ]);

    const stageCounts = this.countBy(
      reports.map((item) => item.workflowStage),
      [
        'new',
        'review',
        'validated',
        'assigned',
        'in_progress',
        'resolved',
        'discarded',
      ],
    );
    const priorityCounts = this.countBy(
      reports.map((item) => item.priority),
      ['low', 'medium', 'high', 'urgent'],
    );
    const publicStateCounts = this.countBy(
      reports.map((item) => item.publicState),
      ['received', 'in_progress', 'resolved', 'unresolved', 'hidden'],
    );

    const areaLoad = reports.reduce<Record<string, number>>((acc, report) => {
      const key = report.currentArea?.name ?? 'Sin área';
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});

    const ownerLoad = reports.reduce<Record<string, number>>((acc, report) => {
      const key = report.currentOwner?.name ?? 'Sin responsable';
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});

    const evidenceModeration = reports.reduce(
      (acc, report) => {
        for (const evidence of report.evidence) {
          const status = evidence.review?.status ?? 'pending';
          acc.total += 1;
          acc[status] += 1;
        }
        return acc;
      },
      {
        total: 0,
        pending: 0,
        approved: 0,
        flagged: 0,
        rejected: 0,
        hidden: 0,
      },
    );

    const resolvedReports = reports.filter(
      (report) => report.workflowStage === 'resolved',
    );
    const avgResolutionHours =
      resolvedReports.length > 0
        ? resolvedReports.reduce((acc, report) => {
            return (
              acc +
              (report.updatedAt.getTime() - report.createdAt.getTime()) /
                (1000 * 60 * 60)
            );
          }, 0) / resolvedReports.length
        : 0;

    return {
      totals: {
        reports: reports.length,
        overdue: reports.filter(
          (report) =>
            !['resolved', 'discarded'].includes(report.workflowStage) &&
            isCaseOverdue(report.slaDueAt),
        ).length,
        unassigned: reports.filter((report) => !report.currentOwnerId).length,
        communications: communications.length,
        communication_failures: communications.filter(
          (item) => item.status === 'failed',
        ).length,
        audit_events: audits.length,
      },
      averages: {
        resolution_hours: Number(avgResolutionHours.toFixed(2)),
      },
      stage_breakdown: stageCounts,
      priority_breakdown: priorityCounts,
      public_state_breakdown: publicStateCounts,
      area_load: Object.entries(areaLoad).map(([label, value]) => ({
        label,
        value,
      })),
      owner_load: Object.entries(ownerLoad).map(([label, value]) => ({
        label,
        value,
      })),
      evidence_moderation: evidenceModeration,
    };
  }

  async exportCases(query: AnalyticsQueryDto) {
    const reports = await this.prisma.report.findMany({
      where: this.buildWhere(query),
      include: {
        currentArea: true,
        currentOwner: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const rows = [
      [
        'id',
        'type',
        'workflow_stage',
        'priority',
        'approval_state',
        'operational_state',
        'public_state',
        'area',
        'owner',
        'sla_due_at',
        'created_at',
      ].join(','),
      ...reports.map((report) =>
        [
          report.id,
          report.type,
          report.workflowStage,
          report.priority,
          report.approvalState,
          report.operationalState,
          report.publicState,
          report.currentArea?.name ?? '',
          report.currentOwner?.name ?? '',
          report.slaDueAt?.toISOString() ?? '',
          report.createdAt.toISOString(),
        ]
          .map(csvEscape)
          .join(','),
      ),
    ];

    return rows.join('\n');
  }

  async exportAudit(query: AnalyticsQueryDto) {
    const audits = await this.prisma.auditLog.findMany({
      where: {
        report: this.buildWhere(query),
      },
      orderBy: { createdAt: 'desc' },
    });

    const rows = [
      [
        'created_at',
        'report_id',
        'resource_type',
        'resource_id',
        'actor',
        'action',
      ].join(','),
      ...audits.map((audit) =>
        [
          audit.createdAt.toISOString(),
          audit.reportId ?? '',
          audit.resourceType ?? '',
          audit.resourceId ?? '',
          audit.actor ?? '',
          audit.action,
        ]
          .map(csvEscape)
          .join(','),
      ),
    ];

    return rows.join('\n');
  }

  private buildWhere(query: AnalyticsQueryDto): Prisma.ReportWhereInput {
    const where: Prisma.ReportWhereInput = {};

    if (query.from || query.to) {
      where.createdAt = {};
      if (query.from) {
        where.createdAt.gte = new Date(query.from);
      }
      if (query.to) {
        where.createdAt.lte = new Date(query.to);
      }
    }

    if (query.area_id) {
      where.currentAreaId = query.area_id;
    }

    if (query.owner_id) {
      where.currentOwnerId = query.owner_id;
    }

    if (query.type) {
      where.type = query.type;
    }

    return where;
  }

  private countBy<T extends string>(values: T[], buckets: readonly T[]) {
    const counts = Object.fromEntries(
      buckets.map((bucket) => [bucket, 0]),
    ) as Record<T, number>;
    for (const value of values) {
      counts[value] = (counts[value] ?? 0) + 1;
    }
    return counts;
  }
}
