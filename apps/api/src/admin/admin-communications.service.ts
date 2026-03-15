import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { NotificationChannel, NotificationEvent } from '@prisma/client';
import { AuditLogService } from '../audit/audit-log.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  EMAIL_PROVIDER,
  WHATSAPP_PROVIDER,
} from '../notifications/notification-provider';
import type { NotificationProvider } from '../notifications/notification-provider';
import { AdminActorService } from './admin-actor.service';
import { AdminCasesService } from './admin-cases.service';
import { CommunicationQueryDto } from './dto/communication-query.dto';
import { CreateCommunicationDto } from './dto/create-communication.dto';

@Injectable()
export class AdminCommunicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly actorService: AdminActorService,
    private readonly casesService: AdminCasesService,
    private readonly auditLogService: AuditLogService,
    @Inject(EMAIL_PROVIDER)
    private readonly emailProvider: NotificationProvider,
    @Inject(WHATSAPP_PROVIDER)
    private readonly whatsappProvider: NotificationProvider,
  ) {}

  async list(query: CommunicationQueryDto) {
    const communications = await this.prisma.caseCommunication.findMany({
      where: {
        reportId: query.report_id ?? undefined,
        channel: query.channel ?? undefined,
        status: query.status ?? undefined,
      },
      include: {
        report: true,
        actor: true,
        template: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return communications.map((item) => ({
      id: item.id,
      report_id: item.reportId,
      report_type: item.report.type,
      channel: item.channel,
      status: item.status,
      destination: item.destination,
      subject: item.subject,
      body: item.body,
      sent_at: item.sentAt?.toISOString() ?? null,
      created_at: item.createdAt.toISOString(),
      delivery_error: item.deliveryError,
      actor: item.actor
        ? {
            id: item.actor.id,
            name: item.actor.name,
          }
        : null,
      template: item.template
        ? {
            id: item.template.id,
            name: item.template.name,
          }
        : null,
    }));
  }

  async send(dto: CreateCommunicationDto, actorId?: string | null) {
    const actor = await this.actorService.require(actorId);

    const template = dto.template_id
      ? await this.prisma.communicationTemplate.findUnique({
          where: { id: dto.template_id },
        })
      : null;

    if (dto.template_id && !template) {
      throw new NotFoundException('Template not found');
    }

    const { report, variables } =
      await this.casesService.getCommunicationTemplateVariables(dto.report_id);

    const destination =
      dto.destination ??
      (dto.channel === 'email' ? report.contactEmail : report.contactWhatsapp);

    if (!destination) {
      throw new NotFoundException(
        'Case does not have a destination for this channel',
      );
    }

    const body = dto.body
      ? this.casesService.renderTemplateBody(dto.body, variables)
      : template
        ? this.casesService.renderTemplateBody(template.body, variables)
        : '';

    const subject =
      dto.subject ??
      (template?.subject
        ? this.casesService.renderTemplateBody(template.subject, variables)
        : null);

    let status: 'sent' | 'failed' = 'sent';
    let deliveryError: string | null = null;
    let sentAt: Date | null = new Date();

    try {
      await this.getProvider(dto.channel).send(
        NotificationEvent.state_change,
        destination,
        {
          reportId: report.id,
          publicState: report.publicState,
          type: report.type,
          body,
          subject,
          actor: actor.name,
        },
      );
    } catch (error) {
      status = 'failed';
      deliveryError =
        error instanceof Error ? error.message : 'Unknown delivery error';
      sentAt = null;
    }

    const communication =
      await this.casesService.createManualCommunicationRecord({
        reportId: report.id,
        actorId: actor.id,
        templateId: template?.id ?? null,
        channel: dto.channel,
        destination,
        subject,
        body,
        status,
        deliveryError,
        sentAt,
      });

    await this.prisma.report.update({
      where: { id: report.id },
      data: {
        lastActivityAt: new Date(),
      },
    });

    await this.auditLogService.record({
      reportId: report.id,
      actor: actor.name,
      resourceType: 'case_communication',
      resourceId: communication.id,
      action:
        status === 'sent'
          ? 'case.communication.sent'
          : 'case.communication.failed',
      payload: {
        channel: dto.channel,
        destination,
        templateId: template?.id ?? null,
        error: deliveryError,
      },
    });

    return {
      id: communication.id,
      report_id: communication.reportId,
      channel: communication.channel,
      status: communication.status,
      destination: communication.destination,
      subject: communication.subject,
      body: communication.body,
      sent_at: communication.sentAt?.toISOString() ?? null,
      delivery_error: communication.deliveryError,
    };
  }

  private getProvider(channel: NotificationChannel) {
    return channel === 'email' ? this.emailProvider : this.whatsappProvider;
  }
}
