import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuditLogService } from '../audit/audit-log.service';
import { AdminAuditQueryDto } from './dto/admin-audit-query.dto';

@ApiTags('admin-audit')
@Controller('admin/audit')
export class AdminAuditController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Get()
  list(@Query() query: AdminAuditQueryDto) {
    return this.auditLogService.list(query.report_id);
  }
}
