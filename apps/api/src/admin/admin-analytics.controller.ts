import { Controller, Get, Header, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminAnalyticsService } from './admin-analytics.service';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';

@ApiTags('admin-analytics')
@Controller('admin/analytics')
export class AdminAnalyticsController {
  constructor(private readonly adminAnalyticsService: AdminAnalyticsService) {}

  @Get('overview')
  overview(@Query() query: AnalyticsQueryDto) {
    return this.adminAnalyticsService.overview(query);
  }

  @Get('cases/export')
  @Header('content-type', 'text/csv; charset=utf-8')
  async exportCases(@Query() query: AnalyticsQueryDto) {
    return this.adminAnalyticsService.exportCases(query);
  }

  @Get('audit/export')
  @Header('content-type', 'text/csv; charset=utf-8')
  async exportAudit(@Query() query: AnalyticsQueryDto) {
    return this.adminAnalyticsService.exportAudit(query);
  }
}
