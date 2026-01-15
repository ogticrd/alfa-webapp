import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateReportDto } from './dto/create-report.dto';
import { REPORTS_REPOSITORY } from './reports.repository';
import type { ReportsRepository } from './reports.repository';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { PublicReportsQueryDto } from './dto/public-reports-query.dto';
import { AdminReportsQueryDto } from './dto/admin-reports-query.dto';
import { UpdateApprovalDto } from './dto/update-approval.dto';
import { UpdateOperationalStateDto } from './dto/update-operational-state.dto';
import { Prisma } from '@prisma/client';

const EVIDENCE_MIME_MAP = {
  'image/jpeg': { type: 'photo', ext: '.jpg' },
  'image/png': { type: 'photo', ext: '.png' },
  'video/mp4': { type: 'video', ext: '.mp4' },
} as const;

@Injectable()
export class ReportsService {
  constructor(
    @Inject(REPORTS_REPOSITORY)
    private readonly reportsRepository: ReportsRepository,
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
  ) {}

  create(dto: CreateReportDto) {
    const hasContact = Boolean(dto.contact_email || dto.contact_whatsapp);
    if (hasContact && dto.contact_consent !== true) {
      throw new BadRequestException('Consent required when contact is provided');
    }

    return this.reportsRepository.create(dto);
  }

  async listPublic(query: PublicReportsQueryDto) {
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

    return reports.map((report) => ({
      id: report.id,
      type: report.type,
      description: report.description,
      location_text: report.locationText,
      public_state: report.publicState,
      created_at: report.createdAt.toISOString(),
    }));
  }

  async getPublic(reportId: string) {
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

    return {
      id: report.id,
      type: report.type,
      description: report.description,
      location_text: report.locationText,
      public_state: report.publicState,
      created_at: report.createdAt.toISOString(),
    };
  }

  async addEvidence(reportId: string, files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one file is required');
    }

    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (!report) {
      throw new NotFoundException('Report not found');
    }

    const prepared = files.map((file) => {
      const mime = EVIDENCE_MIME_MAP[file.mimetype as keyof typeof EVIDENCE_MIME_MAP];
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
        await this.storageService.uploadObject(storageKey, file.buffer, file.mimetype);

        return this.prisma.evidence.create({
          data: {
            reportId,
            type: mime.type,
            storageKey,
            originalFilename: file.originalname,
            mimeType: file.mimetype,
            sizeBytes: file.size,
          },
        });
      }),
    );

    return {
      evidence: evidence.map((item) => ({
        id: item.id,
        type: item.type,
        mime_type: item.mimeType,
      })),
    };
  }

  async listAdmin(query: AdminReportsQueryDto) {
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
      created_at: report.createdAt.toISOString(),
    }));
  }

  async getAdmin(reportId: string) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: { evidence: true },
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
      internal_subreason: report.internalSubreason,
      created_at: report.createdAt.toISOString(),
      evidence,
    };
  }

  async updateApprovalState(reportId: string, dto: UpdateApprovalDto) {
    const updated = await this.prisma.report.update({
      where: { id: reportId },
      data: { approvalState: dto.approval_state },
      select: { id: true, approvalState: true },
    });

    return { id: updated.id, approval_state: updated.approvalState };
  }

  async updateOperationalState(reportId: string, dto: UpdateOperationalStateDto) {
    const updated = await this.prisma.report.update({
      where: { id: reportId },
      data: { operationalState: dto.operational_state },
      select: { id: true, operationalState: true },
    });

    return { id: updated.id, operational_state: updated.operationalState };
  }
}
