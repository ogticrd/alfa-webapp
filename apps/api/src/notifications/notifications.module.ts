import { Global, Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { EMAIL_PROVIDER, WHATSAPP_PROVIDER } from './notification-provider';
import { NotificationDispatcherService } from './notification-dispatcher.service';
import { NotificationsService } from './notifications.service';
import { NOTIFICATIONS_REPOSITORY } from './notifications.repository';
import { PrismaNotificationsRepository } from './prisma-notifications.repository';
import { EmailProviderService } from './email-provider.service';
import { WhatsappProviderService } from './whatsapp-provider.service';

@Global()
@Module({
  imports: [AuditModule],
  providers: [
    NotificationsService,
    NotificationDispatcherService,
    {
      provide: NOTIFICATIONS_REPOSITORY,
      useClass: PrismaNotificationsRepository,
    },
    { provide: EMAIL_PROVIDER, useClass: EmailProviderService },
    { provide: WHATSAPP_PROVIDER, useClass: WhatsappProviderService },
  ],
  exports: [
    NotificationsService,
    NotificationDispatcherService,
    EMAIL_PROVIDER,
    WHATSAPP_PROVIDER,
  ],
})
export class NotificationsModule {}
