import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { CreateReportDto, PublicListQueryDto } from './dto';
import { ReportsService } from './reports.service';

const STORAGE_DIR = process.env.STORAGE_DIR ?? './storage/evidence';
const MAX_FILE_MB = Number(process.env.STORAGE_MAX_FILE_MB ?? 25);
const ALLOWED_MIME = /^(image\/(jpeg|png|webp|heic|heif)|video\/(mp4|quicktime|webm))$/;

mkdirSync(STORAGE_DIR, { recursive: true });

@Controller()
export class PublicReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Post('reports')
  @Throttle({
    default: {
      limit: Number(process.env.RATE_LIMIT_MAX ?? 10),
      ttl: Number(process.env.RATE_LIMIT_WINDOW_S ?? 60) * 1000,
    },
  })
  @UseInterceptors(
    FilesInterceptor('evidence', 5, {
      storage: diskStorage({
        destination: STORAGE_DIR,
        filename: (_req, file, cb) =>
          cb(null, `${randomUUID()}${extname(file.originalname)}`),
      }),
      limits: { fileSize: MAX_FILE_MB * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (ALLOWED_MIME.test(file.mimetype)) cb(null, true);
        else
          cb(
            new BadRequestException(
              `Tipo de archivo no permitido: ${file.mimetype}. Solo imágenes y video.`,
            ),
            false,
          );
      },
    }),
  )
  create(
    @Body() dto: CreateReportDto,
    @UploadedFiles() files: Express.Multer.File[] = [],
  ) {
    return this.reports.create(
      dto,
      files.map((f) => ({
        originalname: f.originalname,
        mimetype: f.mimetype,
        size: f.size,
        path: join(STORAGE_DIR, f.filename),
      })),
    );
  }

  @Get('public/incidents')
  list(@Query() query: PublicListQueryDto) {
    return this.reports.publicList(query);
  }

  @Get('public/incidents/:publicId')
  detail(@Param('publicId') publicId: string) {
    return this.reports.publicDetail(publicId);
  }

  @Get('public/stats')
  stats() {
    return this.reports.publicStats();
  }
}
