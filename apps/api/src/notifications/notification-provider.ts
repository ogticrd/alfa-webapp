import { NotificationEvent } from '@prisma/client';

export const EMAIL_PROVIDER = Symbol('EMAIL_PROVIDER');
export const WHATSAPP_PROVIDER = Symbol('WHATSAPP_PROVIDER');

export interface NotificationProvider {
  send(
    event: NotificationEvent,
    destination: string,
    payload: Record<string, unknown>,
  ): Promise<void>;
}
