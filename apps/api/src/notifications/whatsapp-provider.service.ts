import { Injectable } from '@nestjs/common';
import { NotificationEvent } from '@prisma/client';
import { NotificationProvider } from './notification-provider';

@Injectable()
export class WhatsappProviderService implements NotificationProvider {
  private readonly flakyDestinations = new Set<string>();

  send(
    event: NotificationEvent,
    destination: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    if (
      destination.includes('flaky') &&
      !this.flakyDestinations.has(destination)
    ) {
      this.flakyDestinations.add(destination);
      return Promise.reject(new Error('temporary failure'));
    }

    if (destination.includes('fail')) {
      return Promise.reject(new Error('delivery failure'));
    }

    console.log(
      JSON.stringify({
        level: 'info',
        channel: 'whatsapp',
        event,
        destination,
        payload,
        message: 'notification.stub.sent',
      }),
    );

    return Promise.resolve();
  }
}
