import { Injectable, Logger } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import { PrismaService } from '../prisma/prisma.service';

const MAX_ATTEMPTS = 3;
const RETRY_DELAYS_MS = [10_000, 60_000];

interface NotifyInput {
  reportId: string;
  publicId: string;
  event: 'CONFIRMACION' | 'CAMBIO_ESTADO' | 'RECHAZO';
  publicState?: string;
  email?: string | null;
  phone?: string | null;
}

// SR-04: nada de esto bloquea ni hace fallar la creación/gestión del reporte.
// Los envíos son asíncronos, con reintentos y registro de éxito/fallo.
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private smtp: Transporter | null = null;

  constructor(private readonly prisma: PrismaService) {
    if (process.env.EMAIL_MODE === 'smtp' && process.env.SMTP_HOST) {
      this.smtp = createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        auth: process.env.SMTP_USER
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
      });
    }
  }

  get whatsappEnabled(): boolean {
    return Boolean(
      process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_ID,
    );
  }

  /** Encola y dispara (fire-and-forget) las notificaciones de un evento. */
  notify(input: NotifyInput): void {
    this.enqueue(input).catch((err) =>
      this.logger.error(`Error encolando notificación: ${err.message}`),
    );
  }

  private async enqueue(input: NotifyInput): Promise<void> {
    const { subject, body } = this.compose(input);
    const logs: { id: string }[] = [];

    if (input.email) {
      logs.push(
        await this.prisma.notificationLog.create({
          data: {
            reportId: input.reportId,
            channel: 'EMAIL',
            event: input.event,
            recipient: input.email,
            subject,
            body,
          },
          select: { id: true },
        }),
      );
    }
    if (input.phone && this.whatsappEnabled) {
      logs.push(
        await this.prisma.notificationLog.create({
          data: {
            reportId: input.reportId,
            channel: 'WHATSAPP',
            event: input.event,
            recipient: input.phone,
            subject,
            body,
          },
          select: { id: true },
        }),
      );
    }

    for (const log of logs) this.fireAndForget(log.id, 0);
  }

  /** Re-disparo manual desde el backoffice. */
  async retry(notificationId: string): Promise<void> {
    await this.prisma.notificationLog.update({
      where: { id: notificationId },
      data: { status: 'PENDIENTE', lastError: null },
    });
    this.fireAndForget(notificationId, 0, true);
  }

  /**
   * Dispara un envío sin bloquear al llamante. Ningún fallo (BD caída, registro
   * borrado) debe escapar como rechazo sin capturar y tumbar el proceso.
   */
  private fireAndForget(id: string, attemptIndex: number, manual = false): void {
    void this.attemptSend(id, attemptIndex, manual).catch((err: unknown) => {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(
        `Fallo no controlado procesando la notificación ${id}: ${message}`,
      );
    });
  }

  private async attemptSend(
    id: string,
    attemptIndex: number,
    manual = false,
  ): Promise<void> {
    const log = await this.prisma.notificationLog.findUnique({ where: { id } });
    if (!log || log.status === 'ENVIADA') return;

    try {
      if (log.channel === 'EMAIL') {
        await this.sendEmail(log.recipient, log.subject, log.body);
      } else {
        await this.sendWhatsapp(log.recipient, log.body);
      }
      await this.prisma.notificationLog.update({
        where: { id },
        data: { status: 'ENVIADA', attempts: { increment: 1 }, lastError: null },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const attempts = log.attempts + 1;
      const exhausted = manual || attempts >= MAX_ATTEMPTS;
      await this.prisma.notificationLog.update({
        where: { id },
        data: {
          status: exhausted ? 'FALLIDA' : 'PENDIENTE',
          attempts: { increment: 1 },
          lastError: message,
        },
      });
      if (!exhausted) {
        const delay =
          RETRY_DELAYS_MS[Math.min(attemptIndex, RETRY_DELAYS_MS.length - 1)];
        setTimeout(() => this.fireAndForget(id, attemptIndex + 1), delay);
      } else {
        this.logger.warn(
          `Notificación ${id} FALLIDA tras ${attempts} intento(s): ${message}`,
        );
      }
    }
  }

  private async sendEmail(to: string, subject: string, body: string) {
    if (this.smtp) {
      await this.smtp.sendMail({
        from: process.env.EMAIL_FROM ?? 'notificaciones@alfa.local',
        to,
        subject,
        text: body,
      });
      return;
    }
    // Modo console (desarrollo): registra y se considera entregado
    this.logger.log(`[EMAIL:console] para=${to} asunto="${subject}"`);
  }

  private async sendWhatsapp(to: string, body: string) {
    const token = process.env.WHATSAPP_API_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_ID;
    if (!token || !phoneId) throw new Error('Canal WhatsApp no configurado');
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${phoneId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to,
          type: 'text',
          text: { body },
        }),
      },
    );
    if (!res.ok) {
      throw new Error(`WhatsApp API ${res.status}: ${await res.text()}`);
    }
  }

  private compose(input: NotifyInput): { subject: string; body: string } {
    const base = process.env.PUBLIC_BASE_URL ?? '';
    const link = `${base}/incidencias`;
    switch (input.event) {
      case 'CONFIRMACION':
        return {
          subject: `ALFA — Reporte ${input.publicId} recibido`,
          body:
            `Tu reporte fue recibido con el ID ${input.publicId}. ` +
            `Guárdalo para dar seguimiento. Puedes ver el estado público en ${link}. ` +
            `Te notificaremos cuando cambie el estado de tu caso.`,
        };
      case 'CAMBIO_ESTADO':
        return {
          subject: `ALFA — Actualización del reporte ${input.publicId}`,
          body:
            `El estado de tu reporte ${input.publicId} cambió a: ${this.label(
              input.publicState,
            )}. Consulta el listado público en ${link}.`,
        };
      case 'RECHAZO':
        return {
          subject: `ALFA — Reporte ${input.publicId}`,
          body:
            `Tu reporte ${input.publicId} no pudo ser validado para publicación. ` +
            `Si tienes información adicional, puedes enviar un nuevo reporte.`,
        };
    }
  }

  private label(publicState?: string): string {
    switch (publicState) {
      case 'en_proceso':
        return 'En proceso';
      case 'concluido':
        return 'Concluido';
      case 'no_concluido':
        return 'No concluido';
      default:
        return 'Recibido';
    }
  }
}
