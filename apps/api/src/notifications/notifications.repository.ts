import {
  NotificationChannel,
  NotificationEvent,
  NotificationStatus,
  Prisma,
} from '@prisma/client';

export const NOTIFICATIONS_REPOSITORY = Symbol('NOTIFICATIONS_REPOSITORY');

export type NotificationPayload = Record<string, unknown>;

export type CreateNotificationInput = {
  reportId: string;
  channel: NotificationChannel;
  destination: string;
  event: NotificationEvent;
  payload: Prisma.InputJsonValue;
};

export type DispatchableNotification = {
  id: string;
  channel: NotificationChannel;
  destination: string;
  event: NotificationEvent;
  payload: NotificationPayload;
  attemptCount: number;
};

export interface NotificationsRepository {
  createMany(input: CreateNotificationInput[]): Promise<void>;
  findDispatchable(limit?: number): Promise<DispatchableNotification[]>;
  markSent(notificationId: string): Promise<void>;
  markFailed(
    notificationId: string,
    status: NotificationStatus,
    errorMessage: string,
  ): Promise<void>;
}
