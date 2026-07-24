import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  APPROVAL_TRANSITIONS,
  CASE_TRANSITIONS,
  derivePublicState,
  deriveZone,
  generatePublicId,
} from '../common/domain';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  AdminListQueryDto,
  CreateReportDto,
  PublicListQueryDto,
} from './dto';

interface EvidenceUpload {
  originalname: string;
  mimetype: string;
  size: number;
  path: string;
}

const STATS_TTL_MS = 30_000;

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);
  private statsCache: { data: unknown; at: number } | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  // ─── Creación (público) ───────────────────────────────────────────────

  async create(dto: CreateReportDto, evidence: EvidenceUpload[]) {
    // BR-04: si hay contacto o se piden notificaciones, consentimiento obligatorio
    const hasContactData = Boolean(
      dto.email || dto.phone || dto.cedula || dto.fullName,
    );
    if ((dto.wantsNotifications || hasContactData) && !dto.consentAccepted) {
      throw new BadRequestException(
        'Debes aceptar el consentimiento para registrar datos de contacto o recibir notificaciones.',
      );
    }

    const zone = deriveZone(dto.city, dto.province, dto.lat, dto.lng);
    const publicId = generatePublicId();

    const report = await this.prisma.report.create({
      data: {
        publicId,
        type: dto.type as never,
        description: dto.description,
        species: dto.species,
        breed: dto.breed,
        color: dto.color,
        incidentAt: dto.incidentAt ? new Date(dto.incidentAt) : undefined,
        size: dto.size,
        tagId: dto.tagId,
        hasOffspring: (dto.hasOffspring ?? 'NO_SE') as never,
        lat: dto.lat,
        lng: dto.lng,
        address: dto.address,
        city: dto.city,
        province: dto.province,
        postalCode: dto.postalCode,
        reference: dto.reference,
        zone,
        contact: hasContactData || dto.wantsNotifications
          ? {
              create: {
                wantsNotifications: dto.wantsNotifications,
                cedula: dto.cedula,
                fullName: dto.fullName,
                email: dto.email,
                phone: dto.phone,
                consentAccepted: dto.consentAccepted,
                consentAt: dto.consentAccepted ? new Date() : null,
              },
            }
          : undefined,
        evidence: {
          create: evidence.map((f) => ({
            filename: f.originalname,
            mimeType: f.mimetype,
            sizeBytes: f.size,
            storagePath: f.path,
          })),
        },
        transitions: {
          create: { field: 'SYSTEM', fromValue: 'ENVIADO', toValue: 'RECIBIDO' },
        },
      },
      select: { id: true, publicId: true, createdAt: true },
    });

    // SR-04: la confirmación es fire-and-forget; nunca bloquea la creación
    if (dto.wantsNotifications && dto.consentAccepted) {
      this.notifications.notify({
        reportId: report.id,
        publicId: report.publicId,
        event: 'CONFIRMACION',
        email: dto.email,
        phone: dto.phone,
      });
    }

    return {
      publicId: report.publicId,
      createdAt: report.createdAt,
      systemState: 'recibido',
      publicState: 'recibido',
    };
  }

  // ─── Listado público anonimizado (BR-01) ──────────────────────────────

  async publicList(q: PublicListQueryDto) {
    const where: Prisma.ReportWhereInput = {
      approval: { not: 'RECHAZADO' },
      systemState: 'RECIBIDO',
    };
    if (q.type) where.type = q.type as never;
    if (q.zone) where.zone = { contains: q.zone, mode: 'insensitive' };
    if (q.dateFrom || q.dateTo) {
      where.createdAt = {};
      if (q.dateFrom) where.createdAt.gte = new Date(q.dateFrom);
      if (q.dateTo) where.createdAt.lte = new Date(q.dateTo);
    }
    if (q.state === 'recibido') {
      where.OR = [{ approval: 'PENDIENTE' }, { approval: 'APROBADO', caseState: null }];
    } else if (q.state === 'en_proceso') {
      where.approval = 'APROBADO';
      where.caseState = 'EN_PROCESO';
    } else if (q.state === 'concluido') {
      where.approval = 'APROBADO';
      where.caseState = 'CONCLUIDO';
    } else if (q.state === 'no_concluido') {
      where.approval = 'APROBADO';
      where.caseState = 'NO_CONCLUIDO';
    }

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.report.count({ where }),
      this.prisma.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
        // BR-01: selección estricta — jamás PII, coordenadas ni evidencia
        select: {
          publicId: true,
          type: true,
          approval: true,
          caseState: true,
          zone: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      total,
      page: q.page,
      pageSize: q.pageSize,
      items: rows.map((r) => ({
        publicId: r.publicId,
        type: r.type,
        publicState: derivePublicState(r.approval, r.caseState),
        zone: r.zone,
        createdAt: r.createdAt,
      })),
    };
  }

  async publicDetail(publicId: string) {
    const r = await this.prisma.report.findUnique({
      where: { publicId },
      select: {
        publicId: true,
        type: true,
        approval: true,
        caseState: true,
        zone: true,
        createdAt: true,
      },
    });
    if (!r || r.approval === 'RECHAZADO') {
      throw new NotFoundException('Reporte no encontrado');
    }
    return {
      publicId: r.publicId,
      type: r.type,
      publicState: derivePublicState(r.approval, r.caseState),
      zone: r.zone,
      createdAt: r.createdAt,
    };
  }

  // ─── Estadísticas públicas (BR-07: solo aprobados) ────────────────────

  async publicStats() {
    if (this.statsCache && Date.now() - this.statsCache.at < STATS_TTL_MS) {
      return this.statsCache.data;
    }
    const grouped = await this.prisma.report.groupBy({
      by: ['caseState'],
      where: { approval: 'APROBADO' },
      _count: { _all: true },
    });
    const count = (state: string | null) =>
      grouped.find((g) => g.caseState === state)?._count._all ?? 0;
    const enProceso = count('EN_PROCESO');
    const concluido = count('CONCLUIDO');
    const noConcluido = count('NO_CONCLUIDO');
    const sinEstado = count(null);
    const total = enProceso + concluido + noConcluido + sinEstado;
    const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

    const data = {
      totalAprobados: total,
      enProceso,
      concluido,
      noConcluido,
      pctEnProceso: pct(enProceso),
      pctConcluido: pct(concluido),
      pctNoConcluido: pct(noConcluido),
      actualizadoEn: new Date().toISOString(),
    };
    this.statsCache = { data, at: Date.now() };
    return data;
  }

  // ─── Backoffice ───────────────────────────────────────────────────────

  async adminList(q: AdminListQueryDto) {
    const where: Prisma.ReportWhereInput = {};
    if (q.approval) where.approval = q.approval as never;
    if (q.caseState) where.caseState = q.caseState as never;
    if (q.type) where.type = q.type as never;
    if (q.search) {
      where.OR = [
        { publicId: { contains: q.search, mode: 'insensitive' } },
        { description: { contains: q.search, mode: 'insensitive' } },
        { zone: { contains: q.search, mode: 'insensitive' } },
      ];
    }
    const [total, items] = await this.prisma.$transaction([
      this.prisma.report.count({ where }),
      this.prisma.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
        include: {
          contact: { select: { wantsNotifications: true, email: true } },
          _count: { select: { evidence: true, notifications: true } },
        },
      }),
    ]);
    return { total, page: q.page, pageSize: q.pageSize, items };
  }

  async adminDetail(id: string) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: {
        contact: true,
        evidence: true,
        notifications: { orderBy: { createdAt: 'desc' } },
        transitions: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!report) throw new NotFoundException('Reporte no encontrado');
    return {
      ...report,
      publicState: derivePublicState(report.approval, report.caseState),
    };
  }

  async approve(id: string, actorId: string, actorEmail: string) {
    const report = await this.getForTransition(id);
    this.assertApprovalTransition(report.approval, 'APROBADO');

    const updated = await this.prisma.report.update({
      where: { id },
      data: {
        approval: 'APROBADO',
        transitions: {
          create: {
            field: 'APPROVAL',
            fromValue: report.approval,
            toValue: 'APROBADO',
            actorId,
          },
        },
      },
    });
    await this.audit(actorId, actorEmail, 'APROBAR_REPORTE', id, {
      publicId: report.publicId,
    });
    this.statsCache = null;
    return updated;
  }

  async reject(
    id: string,
    actorId: string,
    actorEmail: string,
    reason?: string,
  ) {
    const report = await this.getForTransition(id);
    this.assertApprovalTransition(report.approval, 'RECHAZADO');

    const updated = await this.prisma.report.update({
      where: { id },
      data: {
        approval: 'RECHAZADO',
        rejectReason: reason,
        transitions: {
          create: {
            field: 'APPROVAL',
            fromValue: report.approval,
            toValue: 'RECHAZADO',
            actorId,
          },
        },
      },
    });
    await this.audit(actorId, actorEmail, 'RECHAZAR_REPORTE', id, {
      publicId: report.publicId,
      reason: reason ?? null,
    });
    this.notifyCitizen(id, 'RECHAZO');
    this.statsCache = null;
    return updated;
  }

  async setCaseState(
    id: string,
    caseState: string,
    actorId: string,
    actorEmail: string,
  ) {
    const report = await this.getForTransition(id);
    if (report.approval !== 'APROBADO') {
      throw new ConflictException(
        'El estado del caso solo puede gestionarse en reportes aprobados.',
      );
    }
    if (report.caseState === null) {
      if (caseState !== 'EN_PROCESO') {
        throw new ConflictException(
          'Un caso aprobado debe iniciar en EN_PROCESO.',
        );
      }
    } else {
      const allowed = CASE_TRANSITIONS[report.caseState] ?? [];
      if (!allowed.includes(caseState)) {
        throw new ConflictException(
          `Transición inválida: ${report.caseState} → ${caseState}.`,
        );
      }
    }

    const updated = await this.prisma.report.update({
      where: { id },
      data: {
        caseState: caseState as never,
        transitions: {
          create: {
            field: 'CASE_STATE',
            fromValue: report.caseState,
            toValue: caseState,
            actorId,
          },
        },
      },
    });
    await this.audit(actorId, actorEmail, 'CAMBIAR_ESTADO_CASO', id, {
      publicId: report.publicId,
      from: report.caseState,
      to: caseState,
    });
    this.notifyCitizen(id, 'CAMBIO_ESTADO');
    this.statsCache = null;
    return updated;
  }

  async getEvidenceFile(reportId: string, evidenceId: string) {
    const file = await this.prisma.evidenceFile.findFirst({
      where: { id: evidenceId, reportId },
    });
    if (!file) throw new NotFoundException('Evidencia no encontrada');
    return file;
  }

  // ─── Helpers ──────────────────────────────────────────────────────────

  private async getForTransition(id: string) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      select: { id: true, publicId: true, approval: true, caseState: true },
    });
    if (!report) throw new NotFoundException('Reporte no encontrado');
    return report;
  }

  private assertApprovalTransition(from: string, to: string) {
    const allowed = APPROVAL_TRANSITIONS[from] ?? [];
    if (!allowed.includes(to)) {
      throw new ConflictException(`Transición inválida: ${from} → ${to}.`);
    }
  }

  private notifyCitizen(reportId: string, event: 'CAMBIO_ESTADO' | 'RECHAZO') {
    void this.prisma.report
      .findUnique({
        where: { id: reportId },
        include: { contact: true },
      })
      .then((report) => {
        if (!report?.contact) return;
        const c = report.contact;
        if (!c.wantsNotifications || !c.consentAccepted) return;
        this.notifications.notify({
          reportId: report.id,
          publicId: report.publicId,
          event,
          publicState:
            derivePublicState(report.approval, report.caseState) ?? undefined,
          email: c.email,
          phone: c.phone,
        });
      })
      // SR-04: notificar nunca debe hacer fallar la transición ya persistida.
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : String(err);
        this.logger.error(
          `No se pudo notificar al ciudadano del reporte ${reportId}: ${message}`,
        );
      });
  }

  private audit(
    actorId: string,
    actorEmail: string,
    action: string,
    reportId: string,
    detail: Record<string, unknown>,
  ) {
    return this.prisma.auditLog.create({
      data: {
        actorId,
        actorEmail,
        action,
        reportId,
        detail: detail as Prisma.InputJsonValue,
      },
    });
  }
}
