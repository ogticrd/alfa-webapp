import { NotificationDispatcherService } from './notification-dispatcher.service';
import {
  NotificationChannel,
  NotificationEvent,
  NotificationStatus,
} from '@prisma/client';

describe('NotificationDispatcherService', () => {
  it('marks pending notifications as sent when providers succeed', async () => {
    const repository = {
      findDispatchable: jest.fn().mockResolvedValue([
        {
          id: 'notification-1',
          channel: NotificationChannel.email,
          destination: 'reporter@example.com',
          event: NotificationEvent.confirmation,
          payload: { reportId: 'report-1' },
          attemptCount: 0,
        },
      ]),
      markSent: jest.fn(),
      markFailed: jest.fn(),
    };
    const emailProvider = { send: jest.fn().mockResolvedValue(undefined) };
    const whatsappProvider = { send: jest.fn() };

    const service = new NotificationDispatcherService(
      repository as never,
      emailProvider as never,
      whatsappProvider as never,
    );

    await service.dispatchPending();

    expect(emailProvider.send).toHaveBeenCalledWith(
      NotificationEvent.confirmation,
      'reporter@example.com',
      expect.objectContaining({ reportId: 'report-1' }),
    );
    expect(repository.markSent).toHaveBeenCalledWith('notification-1');
    expect(repository.markFailed).not.toHaveBeenCalled();
  });

  it('keeps failed notifications dispatchable for a retry', async () => {
    const repository = {
      findDispatchable: jest
        .fn()
        .mockResolvedValueOnce([
          {
            id: 'notification-1',
            channel: NotificationChannel.email,
            destination: 'flaky@example.com',
            event: NotificationEvent.state_change,
            payload: { reportId: 'report-1', publicState: 'resolved' },
            attemptCount: 0,
          },
        ])
        .mockResolvedValueOnce([
          {
            id: 'notification-1',
            channel: NotificationChannel.email,
            destination: 'flaky@example.com',
            event: NotificationEvent.state_change,
            payload: { reportId: 'report-1', publicState: 'resolved' },
            attemptCount: 1,
          },
        ]),
      markSent: jest.fn(),
      markFailed: jest.fn(),
    };
    const emailProvider = {
      send: jest
        .fn()
        .mockRejectedValueOnce(new Error('temporary failure'))
        .mockResolvedValueOnce(undefined),
    };
    const whatsappProvider = { send: jest.fn() };

    const service = new NotificationDispatcherService(
      repository as never,
      emailProvider as never,
      whatsappProvider as never,
    );

    await service.dispatchPending();
    await service.dispatchPending();

    expect(repository.markFailed).toHaveBeenCalledWith(
      'notification-1',
      NotificationStatus.failed,
      'temporary failure',
    );
    expect(repository.markSent).toHaveBeenCalledWith('notification-1');
  });
});
