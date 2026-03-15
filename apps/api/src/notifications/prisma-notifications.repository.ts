import { Injectable } from '@nestjs/common';
import { NotificationStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateNotificationInput,
  DispatchableNotification,
  NotificationsRepository,
} from './notifications.repository';

@Injectable()
export class PrismaNotificationsRepository implements NotificationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createMany(input: CreateNotificationInput[]) {
    if (input.length === 0) {
      return;
    }

    await this.prisma.notification.createMany({
      data: input.map((item) => ({
        reportId: item.reportId,
        channel: item.channel,
        destination: item.destination,
        event: item.event,
        payload: item.payload,
      })),
    });
  }

  async findDispatchable(limit = 20): Promise<DispatchableNotification[]> {
    const notifications = await this.prisma.notification.findMany({
      where: {
        status: {
          in: [NotificationStatus.pending, NotificationStatus.failed],
        },
      },
      orderBy: [{ updatedAt: 'asc' }, { createdAt: 'asc' }],
      take: limit,
    });

    return notifications.map((notification) => ({
      id: notification.id,
      channel: notification.channel,
      destination: notification.destination,
      event: notification.event,
      payload: notification.payload as DispatchableNotification['payload'],
      attemptCount: notification.attemptCount,
    }));
  }

  async markSent(notificationId: string) {
    await this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        status: 'sent',
        errorMsg: null,
        attemptCount: { increment: 1 },
        lastAttemptAt: new Date(),
      },
    });
  }

  async markFailed(
    notificationId: string,
    status: NotificationStatus,
    errorMessage: string,
  ) {
    await this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        status,
        errorMsg: errorMessage,
        attemptCount: { increment: 1 },
        lastAttemptAt: new Date(),
      },
    });
  }
}
