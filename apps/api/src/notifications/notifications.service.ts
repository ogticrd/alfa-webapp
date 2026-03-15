import { Inject, Injectable } from '@nestjs/common';
import {
  NotificationChannel,
  NotificationEvent,
  Prisma,
  PublicState,
} from '@prisma/client';
import { NotificationDispatcherService } from './notification-dispatcher.service';
import { NOTIFICATIONS_REPOSITORY } from './notifications.repository';
import type {
  CreateNotificationInput,
  NotificationsRepository,
} from './notifications.repository';

type ReportNotificationTarget = {
  id: string;
  type: string;
  publicState: PublicState;
  contactEmail?: string | null;
  contactWhatsapp?: string | null;
  contactConsent: boolean;
};

@Injectable()
export class NotificationsService {
  constructor(
    @Inject(NOTIFICATIONS_REPOSITORY)
    private readonly notificationsRepository: NotificationsRepository,
    private readonly dispatcher: NotificationDispatcherService,
  ) {}

  async queueConfirmation(report: ReportNotificationTarget) {
    const notifications = this.buildNotifications(report, 'confirmation', {
      reportId: report.id,
      type: report.type,
      publicState: report.publicState,
    });
    await this.notificationsRepository.createMany(notifications);
    await this.dispatcher.dispatchPending();
  }

  async queueStateChange(report: ReportNotificationTarget) {
    const notifications = this.buildNotifications(report, 'state_change', {
      reportId: report.id,
      type: report.type,
      publicState: report.publicState,
    });
    await this.notificationsRepository.createMany(notifications);
    await this.dispatcher.dispatchPending();
  }

  private buildNotifications(
    report: ReportNotificationTarget,
    event: NotificationEvent,
    payload: Record<string, unknown>,
  ): CreateNotificationInput[] {
    if (!report.contactConsent) {
      return [];
    }

    const notifications: CreateNotificationInput[] = [];

    if (report.contactEmail) {
      notifications.push(
        this.buildNotification(
          report.id,
          'email',
          report.contactEmail,
          event,
          payload,
        ),
      );
    }

    if (report.contactWhatsapp) {
      notifications.push(
        this.buildNotification(
          report.id,
          'whatsapp',
          report.contactWhatsapp,
          event,
          payload,
        ),
      );
    }

    return notifications;
  }

  private buildNotification(
    reportId: string,
    channel: NotificationChannel,
    destination: string,
    event: NotificationEvent,
    payload: Record<string, unknown>,
  ): CreateNotificationInput {
    return {
      reportId,
      channel,
      destination,
      event,
      payload: payload as Prisma.InputJsonValue,
    };
  }
}
