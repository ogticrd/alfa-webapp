import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { NotificationChannel, NotificationStatus } from '@prisma/client';
import { AuditLogService } from '../audit/audit-log.service';
import { EMAIL_PROVIDER, WHATSAPP_PROVIDER } from './notification-provider';
import type { NotificationProvider } from './notification-provider';
import { NOTIFICATIONS_REPOSITORY } from './notifications.repository';
import type { NotificationsRepository } from './notifications.repository';

@Injectable()
export class NotificationDispatcherService
  implements OnModuleInit, OnModuleDestroy
{
  private retryTimer?: NodeJS.Timeout;

  constructor(
    @Inject(NOTIFICATIONS_REPOSITORY)
    private readonly notificationsRepository: NotificationsRepository,
    @Inject(EMAIL_PROVIDER)
    private readonly emailProvider: NotificationProvider,
    @Inject(WHATSAPP_PROVIDER)
    private readonly whatsappProvider: NotificationProvider,
    private readonly auditLogService?: AuditLogService,
  ) {}

  onModuleInit() {
    const retryMs = Number(
      process.env.NOTIFICATION_RETRY_INTERVAL_MS ?? '5000',
    );
    if (retryMs <= 0) {
      return;
    }

    this.retryTimer = setInterval(() => {
      void this.dispatchPending();
    }, retryMs);
    this.retryTimer.unref();
  }

  onModuleDestroy() {
    if (this.retryTimer) {
      clearInterval(this.retryTimer);
    }
  }

  async dispatchPending() {
    const notifications = await this.notificationsRepository.findDispatchable();

    for (const notification of notifications) {
      try {
        await this.getProvider(notification.channel).send(
          notification.event,
          notification.destination,
          notification.payload,
        );
        await this.notificationsRepository.markSent(notification.id);
        await this.auditLogService?.record({
          reportId: String(notification.payload.reportId),
          action: 'notification.sent',
          payload: {
            notificationId: notification.id,
            channel: notification.channel,
            event: notification.event,
          },
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'unknown error';
        await this.notificationsRepository.markFailed(
          notification.id,
          NotificationStatus.failed,
          message,
        );
        await this.auditLogService?.record({
          reportId: String(notification.payload.reportId),
          action: 'notification.failed',
          payload: {
            notificationId: notification.id,
            channel: notification.channel,
            event: notification.event,
            error: message,
          },
        });
      }
    }
  }

  private getProvider(channel: NotificationChannel): NotificationProvider {
    return channel === 'email' ? this.emailProvider : this.whatsappProvider;
  }
}
