import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AdminReportsController } from './admin-reports.controller';
import { PublicReportsController } from './public-reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [AuthModule, NotificationsModule],
  controllers: [PublicReportsController, AdminReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
