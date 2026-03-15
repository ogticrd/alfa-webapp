/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { RateLimitService } from '../src/shared/rate-limit.service';

describe('Reports (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaClient;
  const actorId = 'user-supervisor';

  beforeAll(async () => {
    process.env.DATABASE_URL ||= 'postgres://alfa:alfa@localhost:5432/alfa';
    process.env.RATE_LIMIT_REPORTS_MAX = '3';
    process.env.RATE_LIMIT_REPORTS_WINDOW_MS = '60000';
    process.env.RATE_LIMIT_EVIDENCE_MAX = '2';
    process.env.RATE_LIMIT_EVIDENCE_WINDOW_MS = '60000';
    process.env.NOTIFICATION_RETRY_INTERVAL_MS = '50';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    prisma = new PrismaClient();
    await prisma.$connect();
  });

  beforeEach(async () => {
    await prisma.$transaction([
      prisma.caseCommunication.deleteMany(),
      prisma.caseInternalNote.deleteMany(),
      prisma.caseAssignment.deleteMany(),
      prisma.evidenceReview.deleteMany(),
      prisma.notification.deleteMany(),
      prisma.auditLog.deleteMany(),
      prisma.evidence.deleteMany(),
      prisma.report.deleteMany(),
    ]);
    app.get(RateLimitService).reset();
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.$disconnect();
    }

    if (app) {
      await app.close();
    }
  });

  it('creates a report with consent', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for testing',
        location_text: 'Street 123',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_email: 'a@b.com',
        contact_consent: true,
      })
      .expect(201);

    const reportId = response.body.id;
    const saved = await prisma.report.findUnique({ where: { id: reportId } });
    expect(saved).not.toBeNull();
  });

  it('rejects contact without consent', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for testing',
        location_text: 'Street 123',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_email: 'a@b.com',
        contact_consent: false,
      })
      .expect(400);
  });

  it('uploads evidence for a report', async () => {
    const reportResponse = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for testing',
        location_text: 'Street 123',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_consent: false,
      })
      .expect(201);

    const reportId = reportResponse.body.id;
    const evidencePath = path.join(__dirname, 'fixtures', 'evidence.jpg');

    const uploadResponse = await request(app.getHttpServer())
      .post(`/api/v1/reports/${reportId}/evidence`)
      .attach('files', evidencePath)
      .expect(201);

    expect(uploadResponse.body.evidence).toHaveLength(1);

    const saved = await prisma.evidence.findFirst({ where: { reportId } });
    expect(saved).not.toBeNull();
  });

  it('lists only approved reports', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for testing',
        location_text: 'Street 123',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_consent: false,
      })
      .expect(201);

    const second = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'injury',
        description: 'Report details for testing',
        location_text: 'Street 456',
        location_lat: -12.06,
        location_lng: -77.02,
        contact_consent: false,
      })
      .expect(201);

    await prisma.report.update({
      where: { id: second.body.id },
      data: { approvalState: 'approved' },
    });

    const listResponse = await request(app.getHttpServer())
      .get('/api/v1/reports')
      .expect(200);

    expect(listResponse.body).toHaveLength(1);
    expect(listResponse.body[0].id).toBe(second.body.id);
  });

  it('returns public detail without PII', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for testing',
        location_text: 'Street 123',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_email: 'a@b.com',
        contact_consent: true,
      })
      .expect(201);

    const reportId = response.body.id;

    await prisma.report.update({
      where: { id: reportId },
      data: { approvalState: 'approved' },
    });

    const detailResponse = await request(app.getHttpServer())
      .get(`/api/v1/reports/${reportId}`)
      .expect(200);

    expect(detailResponse.body.id).toBe(reportId);
    expect(detailResponse.body.contact_email).toBeUndefined();
    expect(detailResponse.body.contact_whatsapp).toBeUndefined();
    expect(detailResponse.body.contact_consent).toBeUndefined();
  });

  it('filters admin list by approval state', async () => {
    const pending = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for testing',
        location_text: 'Street 789',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_consent: false,
      })
      .expect(201);

    const approved = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for testing',
        location_text: 'Street 101',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_consent: false,
      })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/reports/${approved.body.id}/approval`)
      .set('x-admin-actor-id', actorId)
      .send({ approval_state: 'approved' })
      .expect(200);

    const listResponse = await request(app.getHttpServer())
      .get('/api/v1/admin/reports?approval_state=approved')
      .expect(200);

    const ids = listResponse.body.map((item: { id: string }) => item.id);
    expect(ids).toContain(approved.body.id);
    expect(ids).not.toContain(pending.body.id);
  });

  it('returns admin detail with PII and evidence urls', async () => {
    const reportResponse = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for testing',
        location_text: 'Street 102',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_email: 'admin@alfa.test',
        contact_consent: true,
      })
      .expect(201);

    const reportId = reportResponse.body.id;
    const evidencePath = path.join(__dirname, 'fixtures', 'evidence.jpg');

    await request(app.getHttpServer())
      .post(`/api/v1/reports/${reportId}/evidence`)
      .attach('files', evidencePath)
      .expect(201);

    const detailResponse = await request(app.getHttpServer())
      .get(`/api/v1/admin/reports/${reportId}`)
      .expect(200);

    expect(detailResponse.body.contact_email).toBe('admin@alfa.test');
    expect(detailResponse.body.evidence.length).toBe(1);
    expect(detailResponse.body.evidence[0].url).toContain('http');
  });

  it('updates operational state via admin', async () => {
    const reportResponse = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for testing',
        location_text: 'Street 103',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_consent: false,
      })
      .expect(201);

    const reportId = reportResponse.body.id;

    const patchResponse = await request(app.getHttpServer())
      .patch(`/api/v1/admin/reports/${reportId}/operational-state`)
      .set('x-admin-actor-id', actorId)
      .send({ operational_state: 'resolved' })
      .expect(200);

    expect(patchResponse.body.operational_state).toBe('resolved');
  });

  it('records audit log and confirmation notification on report creation', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for audit logging',
        location_text: 'Street 220',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_email: 'reporter@example.com',
        contact_consent: true,
      })
      .expect(201);

    const reportId = response.body.id;

    const auditLogs = await prisma.auditLog.findMany({
      where: { reportId },
      orderBy: { createdAt: 'asc' },
    });
    const notifications = await prisma.notification.findMany({
      where: { reportId },
      orderBy: { createdAt: 'asc' },
    });

    expect(auditLogs.map((log) => log.action)).toContain('report.created');
    expect(notifications).toHaveLength(1);
    expect(notifications[0].event).toBe('confirmation');
    expect(notifications[0].status).toBe('sent');
  });

  it('derives public state, writes audit logs and queues state-change notifications', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for transitions',
        location_text: 'Street 221',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_email: 'state@example.com',
        contact_consent: true,
      })
      .expect(201);

    const reportId = response.body.id;

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/reports/${reportId}/approval`)
      .set('x-admin-actor-id', actorId)
      .send({ approval_state: 'approved' })
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/reports/${reportId}/operational-state`)
      .set('x-admin-actor-id', actorId)
      .send({ operational_state: 'resolved' })
      .expect(200);

    const report = await prisma.report.findUniqueOrThrow({
      where: { id: reportId },
    });
    const auditLogs = await prisma.auditLog.findMany({
      where: { reportId },
      orderBy: { createdAt: 'asc' },
    });
    const notifications = await prisma.notification.findMany({
      where: { reportId, event: 'state_change' },
      orderBy: { createdAt: 'asc' },
    });

    expect(report.publicState).toBe('resolved');
    expect(auditLogs.map((log) => log.action)).toEqual(
      expect.arrayContaining([
        'report.approval.updated',
        'report.operational-state.updated',
      ]),
    );
    expect(notifications).toHaveLength(2);
    expect(
      notifications.every((notification) => notification.status === 'sent'),
    ).toBe(true);
  });

  it('lists audit logs filtered by report id', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Report details for audit endpoint',
        location_text: 'Street 222',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_consent: false,
      })
      .expect(201);

    const reportId = response.body.id;

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/reports/${reportId}/approval`)
      .set('x-admin-actor-id', actorId)
      .send({ approval_state: 'approved' })
      .expect(200);

    const auditResponse = await request(app.getHttpServer())
      .get(`/api/v1/admin/audit?report_id=${reportId}`)
      .expect(200);

    expect(auditResponse.body.length).toBeGreaterThan(0);
    expect(
      auditResponse.body.every(
        (entry: { report_id: string }) => entry.report_id === reportId,
      ),
    ).toBe(true);
  });

  it('rate limits report creation requests', async () => {
    const payload = {
      type: 'abuse',
      description: 'Report details for rate limiting',
      location_text: 'Street 223',
      location_lat: -12.05,
      location_lng: -77.03,
      contact_consent: false,
    };

    await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send(payload)
      .expect(201);
    await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send(payload)
      .expect(201);
    await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send(payload)
      .expect(201);
    await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send(payload)
      .expect(429);
  });

  it('requires admin actor header for admin mutations', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Actor validation case',
        location_text: 'Street 224',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_consent: false,
      })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/cases/${response.body.id}/workflow`)
      .send({ workflow_stage: 'review' })
      .expect(400);
  });

  it('returns admin bootstrap with seeded operators and areas', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/admin/bootstrap')
      .set('x-admin-actor-id', actorId)
      .expect(200);

    expect(response.body.current_actor_id).toBe(actorId);
    expect(response.body.users.length).toBeGreaterThan(0);
    expect(response.body.areas.length).toBeGreaterThan(0);
    expect(response.body.templates.length).toBeGreaterThan(0);
  });

  it('creates assignments, notes and evidence reviews from admin cases flow', async () => {
    const reportResponse = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Case workflow for admin actions',
        location_text: 'Street 225',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_email: 'ops@example.com',
        contact_consent: true,
      })
      .expect(201);

    const reportId = reportResponse.body.id;
    const evidencePath = path.join(__dirname, 'fixtures', 'evidence.jpg');

    const uploadResponse = await request(app.getHttpServer())
      .post(`/api/v1/reports/${reportId}/evidence`)
      .attach('files', evidencePath)
      .expect(201);

    const evidenceId = uploadResponse.body.evidence[0].id;

    await request(app.getHttpServer())
      .post(`/api/v1/admin/cases/${reportId}/assignments`)
      .set('x-admin-actor-id', actorId)
      .send({
        area_id: 'area-operations',
        owner_id: 'user-case-manager',
        note: 'Asignado a operaciones.',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/api/v1/admin/cases/${reportId}/notes`)
      .set('x-admin-actor-id', actorId)
      .send({ body: 'Nota interna de seguimiento.' })
      .expect(201);

    const reviewResponse = await request(app.getHttpServer())
      .patch(`/api/v1/admin/evidence/${evidenceId}/review`)
      .set('x-admin-actor-id', actorId)
      .send({
        status: 'approved',
        comment: 'Evidencia valida.',
        sort_order: 1,
      })
      .expect(200);

    expect(reviewResponse.body.status).toBe('approved');

    const detailResponse = await request(app.getHttpServer())
      .get(`/api/v1/admin/cases/${reportId}`)
      .expect(200);

    expect(detailResponse.body.current_area.name).toBe('Operaciones');
    expect(detailResponse.body.current_owner.name).toBe('Luis Gestión');
    expect(detailResponse.body.notes).toHaveLength(1);
    expect(detailResponse.body.evidence[0].review.status).toBe('approved');
  });

  it('sends manual communication and records it in the case history', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/reports')
      .send({
        type: 'abuse',
        description: 'Case for manual communication',
        location_text: 'Street 226',
        location_lat: -12.05,
        location_lng: -77.03,
        contact_email: 'manual@example.com',
        contact_consent: true,
      })
      .expect(201);

    const reportId = response.body.id;

    const communicationResponse = await request(app.getHttpServer())
      .post('/api/v1/admin/communications')
      .set('x-admin-actor-id', actorId)
      .send({
        report_id: reportId,
        channel: 'email',
        template_id: 'template-email-confirmation',
      })
      .expect(201);

    expect(communicationResponse.body.status).toBe('sent');

    const listResponse = await request(app.getHttpServer())
      .get(`/api/v1/admin/communications?report_id=${reportId}`)
      .expect(200);

    expect(listResponse.body).toHaveLength(1);
    expect(listResponse.body[0].report_id).toBe(reportId);
  });

  it('serves public site content and public directories from admin-managed data', async () => {
    const contentResponse = await request(app.getHttpServer())
      .get('/api/v1/site-content/home')
      .expect(200);

    const categoriesResponse = await request(app.getHttpServer())
      .get('/api/v1/directories')
      .expect(200);

    const detailResponse = await request(app.getHttpServer())
      .get('/api/v1/directories/albergues')
      .expect(200);

    expect(contentResponse.body.key).toBe('home');
    expect(categoriesResponse.body.length).toBeGreaterThan(0);
    expect(detailResponse.body.slug).toBe('albergues');
    expect(detailResponse.body.entries.length).toBeGreaterThan(0);
  });
});
