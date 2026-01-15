import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { ReportsRepository } from './reports.repository';

@Injectable()
export class PrismaReportsRepository implements ReportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateReportDto) {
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
      },
      select: {
        id: true,
        techState: true,
        publicState: true,
      },
    });

    return {
      id: report.id,
      tech_state: report.techState,
      public_state: report.publicState,
    };
  }
}
