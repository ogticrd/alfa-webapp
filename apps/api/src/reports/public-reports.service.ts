import {
  BadRequestException,
  HttpException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PublicState } from '@prisma/client';
import { randomUUID } from 'crypto';
import { AuditLogService } from '../audit/audit-log.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RateLimitService } from '../shared/rate-limit.service';
import { StorageService } from '../storage/storage.service';
import { CreateReportDto } from './dto/create-report.dto';
import { PublicReportsQueryDto } from './dto/public-reports-query.dto';
import { ReportStateService } from './report-state.service';

const EVIDENCE_MIME_MAP = {
  'image/jpeg': { type: 'photo', ext: '.jpg' },
  'image/png': { type: 'photo', ext: '.png' },
  'video/mp4': { type: 'video', ext: '.mp4' },
} as const;

@Injectable()
export class PublicReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
    private readonly auditLogService: AuditLogService,
    private readonly notificationsService: NotificationsService,
    private readonly reportStateService: ReportStateService,
    private readonly rateLimitService: RateLimitService,
  ) {}

  async create(dto: CreateReportDto, ipAddress: string) {
    this.enforceRateLimit(
      `reports:create:${ipAddress}`,
      Number(process.env.RATE_LIMIT_REPORTS_MAX ?? '10'),
      Number(process.env.RATE_LIMIT_REPORTS_WINDOW_MS ?? '60000'),
    );

    const hasContact = Boolean(dto.contact_email || dto.contact_whatsapp);
    if (hasContact && dto.contact_consent !== true) {
      throw new BadRequestException(
        'Consent required when contact is provided',
      );
    }

    const publicState = this.reportStateService.derivePublicState({
      approvalState: 'pending',
      operationalState: 'in_progress',
    });

    const report = await this.prisma.report.create({
      data: {
        type: dto.type,
        description: dto.description,
        locationText: dto.location_text,
        locationLat: dto.location_lat,
        locationLng: dto.location_lng,
        contactEmail: dto.contact_email ?? null,
        contactWhatsapp: dto.contact_whatsapp ?? null,
        contactConsent: dto.contact_consent,
        publicState,
        workflowStage: 'new',
        priority: 'medium',
        lastActivityAt: new Date(),
      },
      select: {
        id: true,
        type: true,
        techState: true,
        publicState: true,
        contactEmail: true,
        contactWhatsapp: true,
        contactConsent: true,
      },
    });

    await this.auditLogService.record({
      reportId: report.id,
      resourceType: 'case',
      resourceId: report.id,
      action: 'report.created',
      payload: {
        sourceIp: ipAddress,
        type: report.type,
      },
    });

    await this.notificationsService.queueConfirmation({
      id: report.id,
      type: report.type,
      publicState: report.publicState,
      contactEmail: report.contactEmail,
      contactWhatsapp: report.contactWhatsapp,
      contactConsent: report.contactConsent,
    });

    return {
      id: report.id,
      tech_state: report.techState,
      public_state: report.publicState,
    };
  }

  async list(query: PublicReportsQueryDto) {
    const where: Prisma.ReportWhereInput = {
      approvalState: 'approved',
      publicState: { not: 'hidden' },
    };

    if (query.type) {
      where.type = query.type;
    }

    if (query.public_state && query.public_state !== 'hidden') {
      where.publicState = query.public_state;
    }

    if (query.area) {
      where.locationText = { contains: query.area, mode: 'insensitive' };
    }

    if (query.date_from || query.date_to) {
      where.createdAt = {};
      if (query.date_from) {
        where.createdAt.gte = new Date(query.date_from);
      }
      if (query.date_to) {
        where.createdAt.lte = new Date(query.date_to);
      }
    }

    const reports = await this.prisma.report.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        type: true,
        description: true,
        locationText: true,
        publicState: true,
        createdAt: true,
      },
    });

    return reports.map((report) => this.toPublicResponse(report));
  }

  async detail(reportId: string) {
    const report = await this.prisma.report.findFirst({
      where: {
        id: reportId,
        approvalState: 'approved',
        publicState: { not: 'hidden' },
      },
      select: {
        id: true,
        type: true,
        description: true,
        locationText: true,
        publicState: true,
        createdAt: true,
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return this.toPublicResponse(report);
  }

  async addEvidence(
    reportId: string,
    files: Express.Multer.File[],
    ipAddress: string,
  ) {
    this.enforceRateLimit(
      `reports:evidence:${ipAddress}`,
      Number(process.env.RATE_LIMIT_EVIDENCE_MAX ?? '10'),
      Number(process.env.RATE_LIMIT_EVIDENCE_WINDOW_MS ?? '60000'),
    );

    if (!files || files.length === 0) {
      throw new BadRequestException('At least one file is required');
    }

    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      select: { id: true, type: true },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    const prepared = files.map((file) => {
      const mime =
        EVIDENCE_MIME_MAP[file.mimetype as keyof typeof EVIDENCE_MIME_MAP];
      if (!mime) {
        throw new BadRequestException('Unsupported evidence type');
      }

      return {
        file,
        mime,
        storageKey: `evidence/${reportId}/${randomUUID()}${mime.ext}`,
      };
    });

    const evidence = await Promise.all(
      prepared.map(async ({ file, mime, storageKey }) => {
        await this.storageService.uploadObject(
          storageKey,
          file.buffer,
          file.mimetype,
        );

        const created = await this.prisma.evidence.create({
          data: {
            reportId,
            type: mime.type,
            storageKey,
            originalFilename: file.originalname,
            mimeType: file.mimetype,
            sizeBytes: file.size,
          },
        });

        await this.prisma.evidenceReview.create({
          data: {
            evidenceId: created.id,
            status: 'pending',
          },
        });

        return created;
      }),
    );

    await this.prisma.report.update({
      where: { id: reportId },
      data: {
        lastActivityAt: new Date(),
        workflowStage: 'review',
      },
    });

    await this.auditLogService.record({
      reportId,
      resourceType: 'case',
      resourceId: reportId,
      action: 'report.evidence.added',
      payload: {
        sourceIp: ipAddress,
        count: evidence.length,
        mimeTypes: evidence.map((item) => item.mimeType),
      },
    });

    return {
      evidence: evidence.map((item) => ({
        id: item.id,
        type: item.type,
        mime_type: item.mimeType,
      })),
    };
  }

  private toPublicResponse(report: {
    id: string;
    type: string;
    description: string;
    locationText: string;
    publicState: PublicState;
    createdAt: Date;
  }) {
    return {
      id: report.id,
      type: report.type,
      description: this.reportStateService.sanitizePublicText(
        report.description,
      ),
      location_text: this.reportStateService.sanitizePublicText(
        report.locationText,
      ),
      public_state: report.publicState,
      created_at: report.createdAt.toISOString(),
    };
  }

  private enforceRateLimit(key: string, max: number, windowMs: number) {
    if (this.rateLimitService.consume(key, max, windowMs)) {
      return;
    }

    throw new HttpException('Rate limit exceeded', 429);
  }
}
