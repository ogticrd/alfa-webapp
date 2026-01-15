import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { REPORTS_REPOSITORY } from './reports.repository';
import { PrismaReportsRepository } from './prisma-reports.repository';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [StorageModule],
  controllers: [ReportsController],
  providers: [
    ReportsService,
    { provide: REPORTS_REPOSITORY, useClass: PrismaReportsRepository },
  ],
})
export class ReportsModule {}
