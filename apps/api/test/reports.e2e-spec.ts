import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaClient } from '@prisma/client';
import path from 'path';

describe('Reports (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaClient;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = new PrismaClient();
    await prisma.$connect();
  });

  beforeEach(async () => {
    await prisma.evidence.deleteMany();
    await prisma.report.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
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
    const first = await request(app.getHttpServer())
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
      .send({ operational_state: 'resolved' })
      .expect(200);

    expect(patchResponse.body.operational_state).toBe('resolved');
  });
});
