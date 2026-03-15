import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { MetricsService } from './metrics.service';

@Injectable()
export class RequestLoggingMiddleware implements NestMiddleware {
  constructor(private readonly metricsService: MetricsService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const requestId =
      typeof req.headers['x-request-id'] === 'string'
        ? req.headers['x-request-id']
        : randomUUID();
    const startedAt = Date.now();

    res.setHeader('x-request-id', requestId);

    res.on('finish', () => {
      const routeRecord: unknown = Reflect.get(req, 'route');
      const routePath: unknown =
        routeRecord && typeof routeRecord === 'object'
          ? Reflect.get(routeRecord, 'path')
          : undefined;
      const route =
        typeof routePath === 'string'
          ? `${req.baseUrl}${routePath}`
          : req.originalUrl;
      this.metricsService.record(req.method, route, res.statusCode);

      const payload = {
        level: res.statusCode >= 500 ? 'error' : 'info',
        request_id: requestId,
        method: req.method,
        route,
        status: res.statusCode,
        duration_ms: Date.now() - startedAt,
      };

      const serialized = JSON.stringify(payload);
      if (res.statusCode >= 500) {
        console.error(serialized);
      } else {
        console.log(serialized);
      }
    });

    next();
  }
}
