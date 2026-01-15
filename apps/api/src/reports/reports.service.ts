import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateReportDto } from './dto/create-report.dto';
import { REPORTS_REPOSITORY } from './reports.repository';
import type { ReportsRepository } from './reports.repository';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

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
}
