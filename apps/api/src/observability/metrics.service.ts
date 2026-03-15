import { Injectable } from '@nestjs/common';

type RouteMetric = {
  requests: number;
  errors: number;
};

@Injectable()
export class MetricsService {
  private readonly routeMetrics = new Map<string, RouteMetric>();

  record(method: string, route: string, statusCode: number) {
    const key = `${method} ${route}`;
    const current = this.routeMetrics.get(key) ?? { requests: 0, errors: 0 };

    current.requests += 1;
    if (statusCode >= 500) {
      current.errors += 1;
    }

    this.routeMetrics.set(key, current);
  }

  snapshot() {
    const routes = Array.from(this.routeMetrics.entries()).map(
      ([route, values]) => ({
        route,
        requests: values.requests,
        errors: values.errors,
      }),
    );

    return {
      totals: routes.reduce(
        (acc, item) => ({
          requests: acc.requests + item.requests,
          errors: acc.errors + item.errors,
        }),
        { requests: 0, errors: 0 },
      ),
      routes,
    };
  }
}
