import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { AuditModule } from '../audit/audit.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ReportsController } from './reports.controller';
import { AdminReportsController } from './admin-reports.controller';
import { AdminAuditController } from './admin-audit.controller';
import { StorageModule } from '../storage/storage.module';
import { PublicReportsService } from './public-reports.service';
import { AdminReportsService } from './admin-reports.service';
import { ReportStateService } from './report-state.service';
import { RateLimitService } from '../shared/rate-limit.service';

@Module({
  imports: [StorageModule, AuditModule, NotificationsModule, AdminModule],
  controllers: [
    ReportsController,
    AdminReportsController,
    AdminAuditController,
  ],
  providers: [
    PublicReportsService,
    AdminReportsService,
    ReportStateService,
    RateLimitService,
  ],
})
export class ReportsModule {}
