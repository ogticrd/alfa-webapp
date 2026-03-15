import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuditLogService } from '../audit/audit-log.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateApprovalDto } from '../reports/dto/update-approval.dto';
import { UpdateOperationalStateDto } from '../reports/dto/update-operational-state.dto';
import { StorageService } from '../storage/storage.service';
import { AdminActorService } from './admin-actor.service';
import {
  derivePublicState,
  inferWorkflowStageFromApproval,
  inferWorkflowStageFromOperational,
  interpolateTemplate,
  isCaseOverdue,
} from './admin-helpers';
import { CreateCaseAssignmentDto } from './dto/create-case-assignment.dto';
import { CreateCaseNoteDto } from './dto/create-case-note.dto';
import { CaseQueryDto } from './dto/case-query.dto';
import { UpdateCasePriorityDto } from './dto/update-case-priority.dto';
import { UpdateCaseSlaDto } from './dto/update-case-sla.dto';
import { UpdateCaseWorkflowDto } from './dto/update-case-workflow.dto';
import { UpdateEvidenceReviewDto } from './dto/update-evidence-review.dto';

const CASE_DETAIL_INCLUDE = {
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
    orderBy: { createdAt: 'asc' },
  },
  assignments: {
    include: {
      area: true,
      owner: true,
      actor: true,
    },
    orderBy: { createdAt: 'desc' },
  },
  internalNotes: {
    include: {
      author: true,
    },
    orderBy: { createdAt: 'desc' },
  },
  communications: {
    include: {
      actor: true,
      template: true,
    },
    orderBy: { createdAt: 'desc' },
  },
} satisfies Prisma.ReportInclude;

@Injectable()
export class AdminCasesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
    private readonly auditLogService: AuditLogService,
    private readonly notificationsService: NotificationsService,
    private readonly actorService: AdminActorService,
  ) {}

  async list(query: CaseQueryDto) {
    const where = this.buildListWhere(query);

    const reports = await this.prisma.report.findMany({
      where,
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      include: {
        currentArea: true,
        currentOwner: true,
        evidence: {
          include: {
            review: true,
          },
        },
        communications: {
          select: {
            id: true,
            status: true,
          },
        },
        internalNotes: {
          select: {
            id: true,
          },
        },
      },
    });

    return reports.map((report) => this.toCaseSummary(report));
  }

  async detail(reportId: string) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: CASE_DETAIL_INCLUDE,
    });

    if (!report) {
      throw new NotFoundException('Case not found');
    }

    const evidence = (
      await Promise.all(
        report.evidence.map(async (item) => ({
          id: item.id,
          type: item.type,
          mime_type: item.mimeType,
          original_filename: item.originalFilename,
          created_at: item.createdAt.toISOString(),
          url: await this.storageService.getSignedUrl(item.storageKey),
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
      )
    ).sort((left, right) => left.review.sort_order - right.review.sort_order);

    return {
      ...this.toCaseSummary(report),
      location_lat: report.locationLat,
      location_lng: report.locationLng,
      contact_email: report.contactEmail,
      contact_whatsapp: report.contactWhatsapp,
      contact_consent: report.contactConsent,
      internal_subreason: report.internalSubreason,
      resolution_summary: report.resolutionSummary,
      discard_reason: report.discardReason,
      evidence,
      assignments: report.assignments.map((assignment) => ({
        id: assignment.id,
        created_at: assignment.createdAt.toISOString(),
        note: assignment.note,
        area: assignment.area
          ? {
              id: assignment.area.id,
              name: assignment.area.name,
              slug: assignment.area.slug,
            }
          : null,
        owner: assignment.owner
          ? {
              id: assignment.owner.id,
              name: assignment.owner.name,
              title: assignment.owner.title,
            }
          : null,
        actor: {
          id: assignment.actor.id,
          name: assignment.actor.name,
        },
      })),
      notes: report.internalNotes.map((note) => ({
        id: note.id,
        body: note.body,
        created_at: note.createdAt.toISOString(),
        author: {
          id: note.author.id,
          name: note.author.name,
          title: note.author.title,
        },
      })),
      communications: report.communications.map((communication) => ({
        id: communication.id,
        channel: communication.channel,
        direction: communication.direction,
        status: communication.status,
        destination: communication.destination,
        subject: communication.subject,
        body: communication.body,
        delivery_error: communication.deliveryError,
        sent_at: communication.sentAt?.toISOString() ?? null,
        created_at: communication.createdAt.toISOString(),
        actor: communication.actor
          ? {
              id: communication.actor.id,
              name: communication.actor.name,
            }
          : null,
        template: communication.template
          ? {
              id: communication.template.id,
              name: communication.template.name,
            }
          : null,
      })),
    };
  }

  async updateWorkflow(
    reportId: string,
    dto: UpdateCaseWorkflowDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const current = await this.getReportOrThrow(reportId);

    const data: Prisma.ReportUpdateInput = {
      workflowStage: dto.workflow_stage,
      lastActivityAt: new Date(),
    };

    if (dto.workflow_stage === 'resolved') {
      data.resolutionSummary = dto.reason ?? current.resolutionSummary ?? null;
    }

    if (dto.workflow_stage === 'discarded') {
      data.discardReason = dto.reason ?? current.discardReason ?? null;
    }

    const updated = await this.prisma.report.update({
      where: { id: reportId },
      data,
      include: {
        currentArea: true,
        currentOwner: true,
        evidence: { include: { review: true } },
        communications: { select: { id: true, status: true } },
        internalNotes: { select: { id: true } },
      },
    });

    await this.auditLogService.record({
      reportId,
      actor: actor.name,
      resourceType: 'case',
      resourceId: reportId,
      action: 'case.workflow.updated',
      payload: {
        from: current.workflowStage,
        to: updated.workflowStage,
        reason: dto.reason ?? null,
      },
    });

    return this.toCaseSummary(updated);
  }

  async updatePriority(
    reportId: string,
    dto: UpdateCasePriorityDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const current = await this.getReportOrThrow(reportId);

    const updated = await this.prisma.report.update({
      where: { id: reportId },
      data: {
        priority: dto.priority,
        slaDueAt: dto.sla_due_at ? new Date(dto.sla_due_at) : undefined,
        lastActivityAt: new Date(),
      },
      include: {
        currentArea: true,
        currentOwner: true,
        evidence: { include: { review: true } },
        communications: { select: { id: true, status: true } },
        internalNotes: { select: { id: true } },
      },
    });

    await this.auditLogService.record({
      reportId,
      actor: actor.name,
      resourceType: 'case',
      resourceId: reportId,
      action: 'case.priority.updated',
      payload: {
        from: current.priority,
        to: updated.priority,
        slaDueAt: updated.slaDueAt?.toISOString() ?? null,
      },
    });

    return this.toCaseSummary(updated);
  }

  async updateSla(
    reportId: string,
    dto: UpdateCaseSlaDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const current = await this.getReportOrThrow(reportId);

    const updated = await this.prisma.report.update({
      where: { id: reportId },
      data: {
        slaDueAt:
          dto.sla_due_at === undefined
            ? undefined
            : dto.sla_due_at
              ? new Date(dto.sla_due_at)
              : null,
        resolutionSummary:
          dto.resolution_summary === undefined
            ? undefined
            : dto.resolution_summary,
        lastActivityAt: new Date(),
      },
      include: {
        currentArea: true,
        currentOwner: true,
        evidence: { include: { review: true } },
        communications: { select: { id: true, status: true } },
        internalNotes: { select: { id: true } },
      },
    });

    await this.auditLogService.record({
      reportId,
      actor: actor.name,
      resourceType: 'case',
      resourceId: reportId,
      action: 'case.sla.updated',
      payload: {
        from: current.slaDueAt?.toISOString() ?? null,
        to: updated.slaDueAt?.toISOString() ?? null,
        resolutionSummary: updated.resolutionSummary ?? null,
      },
    });

    return this.toCaseSummary(updated);
  }

  async updateApprovalState(
    reportId: string,
    dto: UpdateApprovalDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const current = await this.getReportOrThrow(reportId);
    const publicState = derivePublicState({
      approvalState: dto.approval_state,
      operationalState: current.operationalState,
    });
    const workflowStage = inferWorkflowStageFromApproval(
      current.workflowStage,
      dto.approval_state,
    );

    const updated = await this.prisma.report.update({
      where: { id: reportId },
      data: {
        approvalState: dto.approval_state,
        publicState,
        workflowStage,
        lastActivityAt: new Date(),
      },
      include: {
        currentArea: true,
        currentOwner: true,
        evidence: { include: { review: true } },
        communications: { select: { id: true, status: true } },
        internalNotes: { select: { id: true } },
      },
    });

    await this.auditLogService.record({
      reportId,
      actor: actor.name,
      resourceType: 'case',
      resourceId: reportId,
      action: 'report.approval.updated',
      payload: {
        from: current.approvalState,
        to: updated.approvalState,
        publicState: updated.publicState,
        workflowStage: updated.workflowStage,
      },
    });

    await this.notificationsService.queueStateChange({
      id: updated.id,
      type: updated.type,
      publicState: updated.publicState,
      contactEmail: updated.contactEmail,
      contactWhatsapp: updated.contactWhatsapp,
      contactConsent: updated.contactConsent,
    });

    return {
      id: updated.id,
      approval_state: updated.approvalState,
      public_state: updated.publicState,
      workflow_stage: updated.workflowStage,
    };
  }

  async updateOperationalState(
    reportId: string,
    dto: UpdateOperationalStateDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const current = await this.getReportOrThrow(reportId);
    const publicState = derivePublicState({
      approvalState: current.approvalState,
      operationalState: dto.operational_state,
    });
    const workflowStage = inferWorkflowStageFromOperational(
      current.workflowStage,
      dto.operational_state,
    );

    const updated = await this.prisma.report.update({
      where: { id: reportId },
      data: {
        operationalState: dto.operational_state,
        publicState,
        workflowStage,
        lastActivityAt: new Date(),
      },
      include: {
        currentArea: true,
        currentOwner: true,
        evidence: { include: { review: true } },
        communications: { select: { id: true, status: true } },
        internalNotes: { select: { id: true } },
      },
    });

    await this.auditLogService.record({
      reportId,
      actor: actor.name,
      resourceType: 'case',
      resourceId: reportId,
      action: 'report.operational-state.updated',
      payload: {
        from: current.operationalState,
        to: updated.operationalState,
        publicState: updated.publicState,
        workflowStage: updated.workflowStage,
      },
    });

    await this.notificationsService.queueStateChange({
      id: updated.id,
      type: updated.type,
      publicState: updated.publicState,
      contactEmail: updated.contactEmail,
      contactWhatsapp: updated.contactWhatsapp,
      contactConsent: updated.contactConsent,
    });

    return {
      id: updated.id,
      operational_state: updated.operationalState,
      public_state: updated.publicState,
      workflow_stage: updated.workflowStage,
    };
  }

  async createAssignment(
    reportId: string,
    dto: CreateCaseAssignmentDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const current = await this.getReportOrThrow(reportId);

    if (!dto.area_id && !dto.owner_id) {
      throw new BadRequestException('At least area_id or owner_id is required');
    }

    const [area, owner] = await Promise.all([
      dto.area_id
        ? this.prisma.adminArea.findUnique({ where: { id: dto.area_id } })
        : Promise.resolve(null),
      dto.owner_id
        ? this.prisma.adminUser.findUnique({ where: { id: dto.owner_id } })
        : Promise.resolve(null),
    ]);

    if (dto.area_id && !area) {
      throw new NotFoundException('Area not found');
    }

    if (dto.owner_id && !owner) {
      throw new NotFoundException('Owner not found');
    }

    const assignment = await this.prisma.caseAssignment.create({
      data: {
        reportId,
        areaId: dto.area_id ?? null,
        ownerId: dto.owner_id ?? null,
        actorId: actor.id,
        note: dto.note ?? null,
      },
      include: {
        area: true,
        owner: true,
        actor: true,
      },
    });

    await this.prisma.report.update({
      where: { id: reportId },
      data: {
        currentAreaId: dto.area_id ?? current.currentAreaId,
        currentOwnerId: dto.owner_id ?? current.currentOwnerId,
        workflowStage:
          current.workflowStage === 'new' ||
          current.workflowStage === 'review' ||
          current.workflowStage === 'validated'
            ? 'assigned'
            : current.workflowStage,
        lastActivityAt: new Date(),
      },
    });

    await this.auditLogService.record({
      reportId,
      actor: actor.name,
      resourceType: 'case',
      resourceId: reportId,
      action: 'case.assignment.created',
      payload: {
        areaId: dto.area_id ?? null,
        ownerId: dto.owner_id ?? null,
        note: dto.note ?? null,
      },
    });

    return {
      id: assignment.id,
      created_at: assignment.createdAt.toISOString(),
      area: assignment.area
        ? {
            id: assignment.area.id,
            name: assignment.area.name,
          }
        : null,
      owner: assignment.owner
        ? {
            id: assignment.owner.id,
            name: assignment.owner.name,
          }
        : null,
      actor: {
        id: assignment.actor.id,
        name: assignment.actor.name,
      },
      note: assignment.note,
    };
  }

  async createNote(
    reportId: string,
    dto: CreateCaseNoteDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    await this.getReportOrThrow(reportId);

    const note = await this.prisma.caseInternalNote.create({
      data: {
        reportId,
        authorId: actor.id,
        body: dto.body,
      },
      include: {
        author: true,
      },
    });

    await this.prisma.report.update({
      where: { id: reportId },
      data: {
        lastActivityAt: new Date(),
      },
    });

    await this.auditLogService.record({
      reportId,
      actor: actor.name,
      resourceType: 'case',
      resourceId: reportId,
      action: 'case.note.created',
      payload: {
        noteId: note.id,
      },
    });

    return {
      id: note.id,
      body: note.body,
      created_at: note.createdAt.toISOString(),
      author: {
        id: note.author.id,
        name: note.author.name,
      },
    };
  }

  async updateEvidenceReview(
    evidenceId: string,
    dto: UpdateEvidenceReviewDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const evidence = await this.prisma.evidence.findUnique({
      where: { id: evidenceId },
    });

    if (!evidence) {
      throw new NotFoundException('Evidence not found');
    }

    const review = await this.prisma.evidenceReview.upsert({
      where: { evidenceId },
      update: {
        status: dto.status,
        comment: dto.comment ?? null,
        sortOrder: dto.sort_order ?? undefined,
        reviewerId: actor.id,
        reviewedAt: new Date(),
      },
      create: {
        evidenceId,
        status: dto.status,
        comment: dto.comment ?? null,
        sortOrder: dto.sort_order ?? 0,
        reviewerId: actor.id,
        reviewedAt: new Date(),
      },
      include: {
        reviewer: true,
      },
    });

    await this.prisma.report.update({
      where: { id: evidence.reportId },
      data: {
        lastActivityAt: new Date(),
      },
    });

    await this.auditLogService.record({
      reportId: evidence.reportId,
      actor: actor.name,
      resourceType: 'evidence',
      resourceId: evidenceId,
      action: 'evidence.review.updated',
      payload: {
        status: review.status,
        comment: review.comment,
        sortOrder: review.sortOrder,
      },
    });

    return {
      id: review.id,
      evidence_id: review.evidenceId,
      status: review.status,
      comment: review.comment,
      sort_order: review.sortOrder,
      reviewed_at: review.reviewedAt?.toISOString() ?? null,
      reviewer: review.reviewer
        ? {
            id: review.reviewer.id,
            name: review.reviewer.name,
          }
        : null,
    };
  }

  async createManualCommunicationRecord(input: {
    reportId: string;
    actorId: string;
    templateId?: string | null;
    channel: 'email' | 'whatsapp';
    destination: string;
    subject?: string | null;
    body: string;
    status: 'draft' | 'sent' | 'failed';
    deliveryError?: string | null;
    sentAt?: Date | null;
  }) {
    return this.prisma.caseCommunication.create({
      data: {
        reportId: input.reportId,
        actorId: input.actorId,
        templateId: input.templateId ?? null,
        channel: input.channel,
        destination: input.destination,
        subject: input.subject ?? null,
        body: input.body,
        status: input.status,
        deliveryError: input.deliveryError ?? null,
        sentAt: input.sentAt ?? null,
      },
      include: {
        actor: true,
        template: true,
      },
    });
  }

  async getCommunicationTemplateVariables(reportId: string) {
    const report = await this.getReportOrThrow(reportId);
    return {
      report,
      variables: {
        report_id: report.id,
        public_state: report.publicState,
        type: report.type,
        area: report.currentArea?.name ?? '',
        owner: report.currentOwner?.name ?? '',
      },
    };
  }

  renderTemplateBody(template: string, variables: Record<string, string>) {
    return interpolateTemplate(template, variables);
  }

  private async getReportOrThrow(reportId: string) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        currentArea: true,
        currentOwner: true,
      },
    });

    if (!report) {
      throw new NotFoundException('Case not found');
    }

    return report;
  }

  private buildListWhere(query: CaseQueryDto): Prisma.ReportWhereInput {
    const where: Prisma.ReportWhereInput = {};

    if (query.workflow_stage) {
      where.workflowStage = query.workflow_stage;
    }

    if (query.priority) {
      where.priority = query.priority;
    }

    if (query.approval_state) {
      where.approvalState = query.approval_state;
    }

    if (query.operational_state) {
      where.operationalState = query.operational_state;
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

    if (query.evidence_status) {
      where.evidence = {
        some: {
          review: {
            is: {
              status: query.evidence_status,
            },
          },
        },
      };
    }

    if (query.overdue === 'true') {
      where.slaDueAt = {
        lt: new Date(),
      };
      where.workflowStage = {
        notIn: ['resolved', 'discarded'],
      };
    }

    if (query.q) {
      where.OR = [
        { id: { contains: query.q, mode: 'insensitive' } },
        { description: { contains: query.q, mode: 'insensitive' } },
        { locationText: { contains: query.q, mode: 'insensitive' } },
        { contactEmail: { contains: query.q, mode: 'insensitive' } },
        { contactWhatsapp: { contains: query.q, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  private toCaseSummary(
    report: Prisma.ReportGetPayload<{
      include: {
        currentArea: true;
        currentOwner: true;
        evidence: { include: { review: true } };
        communications: { select: { id: true; status: true } };
        internalNotes: { select: { id: true } };
      };
    }>,
  ) {
    const evidenceSummary = report.evidence.reduce(
      (acc, item) => {
        const status = item.review?.status ?? 'pending';
        acc.total += 1;
        acc[status] += 1;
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

    const communicationsSummary = report.communications.reduce(
      (acc, item) => {
        acc.total += 1;
        if (item.status === 'failed') {
          acc.failed += 1;
        }
        return acc;
      },
      {
        total: 0,
        failed: 0,
      },
    );

    return {
      id: report.id,
      type: report.type,
      description: report.description,
      location_text: report.locationText,
      tech_state: report.techState,
      approval_state: report.approvalState,
      operational_state: report.operationalState,
      public_state: report.publicState,
      workflow_stage: report.workflowStage,
      priority: report.priority,
      sla_due_at: report.slaDueAt?.toISOString() ?? null,
      last_activity_at: report.lastActivityAt.toISOString(),
      created_at: report.createdAt.toISOString(),
      current_area: report.currentArea
        ? {
            id: report.currentArea.id,
            name: report.currentArea.name,
            slug: report.currentArea.slug,
            color: report.currentArea.color,
          }
        : null,
      current_owner: report.currentOwner
        ? {
            id: report.currentOwner.id,
            name: report.currentOwner.name,
            title: report.currentOwner.title,
          }
        : null,
      evidence_summary: evidenceSummary,
      communications_summary: communicationsSummary,
      note_count: report.internalNotes.length,
      is_overdue: isCaseOverdue(report.slaDueAt),
    };
  }
}
