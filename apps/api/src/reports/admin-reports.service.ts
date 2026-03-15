import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AdminCasesService } from '../admin/admin-cases.service';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { AdminReportsQueryDto } from './dto/admin-reports-query.dto';
import { UpdateApprovalDto } from './dto/update-approval.dto';
import { UpdateOperationalStateDto } from './dto/update-operational-state.dto';

@Injectable()
export class AdminReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
    private readonly adminCasesService: AdminCasesService,
  ) {}

  async list(query: AdminReportsQueryDto) {
    const where: Prisma.ReportWhereInput = {};

    if (query.approval_state) {
      where.approvalState = query.approval_state;
    }

    if (query.operational_state) {
      where.operationalState = query.operational_state;
    }

    if (query.type) {
      where.type = query.type;
    }

    const reports = await this.prisma.report.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        type: true,
        description: true,
        locationText: true,
        contactEmail: true,
        contactWhatsapp: true,
        contactConsent: true,
        techState: true,
        approvalState: true,
        operationalState: true,
        publicState: true,
        workflowStage: true,
        priority: true,
        slaDueAt: true,
        lastActivityAt: true,
        createdAt: true,
      },
    });

    return reports.map((report) => ({
      id: report.id,
      type: report.type,
      description: report.description,
      location_text: report.locationText,
      contact_email: report.contactEmail,
      contact_whatsapp: report.contactWhatsapp,
      contact_consent: report.contactConsent,
      tech_state: report.techState,
      approval_state: report.approvalState,
      operational_state: report.operationalState,
      public_state: report.publicState,
      workflow_stage: report.workflowStage,
      priority: report.priority,
      sla_due_at: report.slaDueAt?.toISOString() ?? null,
      last_activity_at: report.lastActivityAt.toISOString(),
      created_at: report.createdAt.toISOString(),
    }));
  }

  async detail(reportId: string) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        currentArea: true,
        currentOwner: true,
        evidence: {
          include: {
            review: {
              include: {
                reviewer: true,
              },
            },
          },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    const evidence = await Promise.all(
      report.evidence.map(async (item) => ({
        id: item.id,
        type: item.type,
        mime_type: item.mimeType,
        url: await this.storageService.getSignedUrl(item.storageKey),
        created_at: item.createdAt.toISOString(),
        review: {
          status: item.review?.status ?? 'pending',
          comment: item.review?.comment ?? null,
          sort_order: item.review?.sortOrder ?? 0,
          reviewed_at: item.review?.reviewedAt?.toISOString() ?? null,
          reviewer: item.review?.reviewer
            ? {
                id: item.review.reviewer.id,
                name: item.review.reviewer.name,
              }
            : null,
        },
      })),
    );

    return {
      id: report.id,
      type: report.type,
      description: report.description,
      location_text: report.locationText,
      location_lat: report.locationLat,
      location_lng: report.locationLng,
      contact_email: report.contactEmail,
      contact_whatsapp: report.contactWhatsapp,
      contact_consent: report.contactConsent,
      tech_state: report.techState,
      approval_state: report.approvalState,
      operational_state: report.operationalState,
      public_state: report.publicState,
      workflow_stage: report.workflowStage,
      priority: report.priority,
      sla_due_at: report.slaDueAt?.toISOString() ?? null,
      last_activity_at: report.lastActivityAt.toISOString(),
      internal_subreason: report.internalSubreason,
      resolution_summary: report.resolutionSummary,
      discard_reason: report.discardReason,
      current_area: report.currentArea
        ? {
            id: report.currentArea.id,
            name: report.currentArea.name,
            slug: report.currentArea.slug,
          }
        : null,
      current_owner: report.currentOwner
        ? {
            id: report.currentOwner.id,
            name: report.currentOwner.name,
            title: report.currentOwner.title,
          }
        : null,
      created_at: report.createdAt.toISOString(),
      evidence,
    };
  }

  updateApprovalState(
    reportId: string,
    dto: UpdateApprovalDto,
    actorId?: string | null,
  ) {
    return this.adminCasesService.updateApprovalState(reportId, dto, actorId);
  }

  async updateOperationalState(
    reportId: string,
    dto: UpdateOperationalStateDto,
    actorId?: string | null,
  ) {
    return this.adminCasesService.updateOperationalState(
      reportId,
      dto,
      actorId,
    );
  }
}
