import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class ReportsService {
  create(dto: CreateReportDto) {
    const hasContact = Boolean(dto.contact_email || dto.contact_whatsapp);
    if (hasContact && dto.contact_consent !== true) {
      throw new BadRequestException('Consent required when contact is provided');
    }

    return {
      id: randomUUID(),
      tech_state: 'received',
      public_state: 'received',
    };
  }
}
