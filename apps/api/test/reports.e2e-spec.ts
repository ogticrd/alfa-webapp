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
});
