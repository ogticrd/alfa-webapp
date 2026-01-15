import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { CreateReportDto } from './dto/create-report.dto';
import { PublicReportsQueryDto } from './dto/public-reports-query.dto';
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

  @Get()
  list(@Query() query: PublicReportsQueryDto) {
    return this.reportsService.listPublic(query);
  }

  @Get(':id')
  detail(@Param('id') id: string) {
    return this.reportsService.getPublic(id);
  }

  @Post(':id/evidence')
  @UseInterceptors(
    FilesInterceptor('files', 5, {
      storage: memoryStorage(),
    }),
  )
  uploadEvidence(@Param('id') id: string, @UploadedFiles() files: Express.Multer.File[]) {
    return this.reportsService.addEvidence(id, files);
  }
}
