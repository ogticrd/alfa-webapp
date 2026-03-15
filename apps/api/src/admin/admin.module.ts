import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { StorageModule } from '../storage/storage.module';
import { AdminActorService } from './admin-actor.service';
import { AdminAnalyticsController } from './admin-analytics.controller';
import { AdminAnalyticsService } from './admin-analytics.service';
import { AdminBootstrapController } from './admin-bootstrap.controller';
import { AdminCasesController } from './admin-cases.controller';
import { AdminCasesService } from './admin-cases.service';
import { AdminCatalogController } from './admin-catalog.controller';
import { AdminCatalogService } from './admin-catalog.service';
import { AdminCommunicationsController } from './admin-communications.controller';
import { AdminCommunicationsService } from './admin-communications.service';
import { AdminEvidenceController } from './admin-evidence.controller';
import { AdminOrganizationController } from './admin-organization.controller';
import { AdminSeedService } from './admin-seed.service';
import { PublicSiteController } from './public-site.controller';

@Module({
  imports: [AuditModule, NotificationsModule, StorageModule],
  controllers: [
    AdminBootstrapController,
    AdminCasesController,
    AdminEvidenceController,
    AdminCommunicationsController,
    AdminOrganizationController,
    AdminCatalogController,
    AdminAnalyticsController,
    PublicSiteController,
  ],
  providers: [
    AdminActorService,
    AdminSeedService,
    AdminCasesService,
    AdminCatalogService,
    AdminCommunicationsService,
    AdminAnalyticsService,
  ],
  exports: [AdminCasesService, AdminCatalogService],
})
export class AdminModule {}
