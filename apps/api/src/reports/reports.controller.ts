import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import type { Request } from 'express';
import { CreateReportDto } from './dto/create-report.dto';
import { PublicReportsQueryDto } from './dto/public-reports-query.dto';
import { PublicReportsService } from './public-reports.service';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly publicReportsService: PublicReportsService) {}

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
  create(@Body() dto: CreateReportDto, @Req() request: Request) {
    return this.publicReportsService.create(
      dto,
      request.ip ?? request.socket.remoteAddress ?? 'unknown',
    );
  }

  @Get()
  list(@Query() query: PublicReportsQueryDto) {
    return this.publicReportsService.list(query);
  }

  @Get(':id')
  detail(@Param('id') id: string) {
    return this.publicReportsService.detail(id);
  }

  @Post(':id/evidence')
  @UseInterceptors(
    FilesInterceptor('files', 5, {
      storage: memoryStorage(),
      limits: {
        fileSize: 25 * 1024 * 1024,
      },
    }),
  )
  uploadEvidence(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() request: Request,
  ) {
    return this.publicReportsService.addEvidence(
      id,
      files,
      request.ip ?? request.socket.remoteAddress ?? 'unknown',
    );
  }
}
