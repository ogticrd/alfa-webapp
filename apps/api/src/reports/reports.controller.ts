import { Body, Controller, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { CreateReportDto } from './dto/create-report.dto';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @ApiCreatedResponse({
    schema: {
      example: {
        id: 'uuid',
        tech_state: 'received',
        public_state: 'received',
      },
    },
  })
  create(@Body() dto: CreateReportDto) {
    return this.reportsService.create(dto);
  }
}
