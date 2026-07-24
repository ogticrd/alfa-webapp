import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  // Red de seguridad: Node aborta el proceso ante un rechazo sin capturar.
  // Se registra y el servicio sigue en pie.
  const logger = new Logger('Bootstrap');
  process.on('unhandledRejection', (reason: unknown) => {
    const detail =
      reason instanceof Error ? (reason.stack ?? reason.message) : String(reason);
    logger.error(`Rechazo de promesa no capturado: ${detail}`);
  });

  const app = await NestFactory.create(AppModule);

  // CORP cross-origin: el portal (otro origen) embebe imágenes servidas por la API
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.enableCors({
    origin: (process.env.CORS_ORIGIN ?? 'http://localhost:3000').split(','),
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('ALFA API')
    .setDescription('Fase 1 MVP — reportes de incidencias de bienestar animal')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));

  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`ALFA API escuchando en puerto ${port} — Swagger en /docs`);
}
bootstrap();
