import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CreateReportDto } from './dto/create-report.dto';
import { REPORTS_REPOSITORY } from './reports.repository';
import type { ReportsRepository } from './reports.repository';

@Injectable()
export class ReportsService {
  constructor(
    @Inject(REPORTS_REPOSITORY)
    private readonly reportsRepository: ReportsRepository,
  ) {}

  create(dto: CreateReportDto) {
    const hasContact = Boolean(dto.contact_email || dto.contact_whatsapp);
    if (hasContact && dto.contact_consent !== true) {
      throw new BadRequestException('Consent required when contact is provided');
    }

    return this.reportsRepository.create(dto);
  }
}
