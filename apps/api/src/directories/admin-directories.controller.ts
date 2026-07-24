import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import {
  IsArray,
  IsNumber,
  IsBoolean,
  IsEmail,
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { AdminGuard, AdminPayload } from '../auth/admin.guard';
import { PrismaService } from '../prisma/prisma.service';

type AdminRequest = Request & { admin: AdminPayload };

const DIR_STORAGE = join(
  process.env.STORAGE_DIR ?? './storage/evidence',
  '..',
  'directories',
);
mkdirSync(DIR_STORAGE, { recursive: true });

class UpsertEntryDto {
  @IsIn(['ALBERGUE', 'CLINICA', 'REFUGIO_ADOPCION'])
  category!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  website?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsObject()
  schedule?: Record<string, { open: string; close: string } | null>;

  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  whatsapp?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  zone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  hours?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

@Controller('admin/directories')
@UseGuards(AdminGuard)
export class AdminDirectoriesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list() {
    return this.prisma.directoryEntry.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
      include: {
        _count: { select: { corrections: { where: { status: 'PENDIENTE' } } } },
        photos: {
          select: { id: true, filename: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
  }

  @Post()
  create(@Body() dto: UpsertEntryDto, @Req() req: AdminRequest) {
    return this.withAudit(req, 'CREAR_DIRECTORIO', () =>
      this.prisma.directoryEntry.create({ data: dto as never }),
    );
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpsertEntryDto,
    @Req() req: AdminRequest,
  ) {
    await this.ensureExists(id);
    return this.withAudit(req, 'EDITAR_DIRECTORIO', () =>
      this.prisma.directoryEntry.update({ where: { id }, data: dto as never }),
    );
  }

  @Delete(':id')
  async deactivate(@Param('id') id: string, @Req() req: AdminRequest) {
    await this.ensureExists(id);
    return this.withAudit(req, 'DESACTIVAR_DIRECTORIO', () =>
      this.prisma.directoryEntry.update({
        where: { id },
        data: { active: false },
      }),
    );
  }

  // Fotos de la entidad (contenido público del directorio)
  @Post(':id/photos')
  @UseInterceptors(
    FilesInterceptor('photos', 6, {
      storage: diskStorage({
        destination: DIR_STORAGE,
        filename: (_req, file, cb) =>
          cb(null, `${randomUUID()}${extname(file.originalname)}`),
      }),
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) cb(null, true);
        else
          cb(
            new BadRequestException(
              `Tipo no permitido: ${file.mimetype}. Solo JPG/PNG/WebP.`,
            ),
            false,
          );
      },
    }),
  )
  async uploadPhotos(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[] = [],
    @Req() req: AdminRequest,
  ) {
    await this.ensureExists(id);
    const created = await this.prisma.$transaction(
      files.map((f, i) =>
        this.prisma.directoryPhoto.create({
          data: {
            entryId: id,
            filename: f.originalname,
            mimeType: f.mimetype,
            storagePath: join(DIR_STORAGE, f.filename),
            sortOrder: i,
          },
          select: { id: true, filename: true },
        }),
      ),
    );
    await this.prisma.auditLog.create({
      data: {
        actorId: req.admin.sub,
        actorEmail: req.admin.email,
        action: 'SUBIR_FOTOS_DIRECTORIO',
        detail: { entryId: id, count: created.length },
      },
    });
    return created;
  }

  @Delete(':id/photos/:photoId')
  async deletePhoto(
    @Param('id') id: string,
    @Param('photoId') photoId: string,
    @Req() req: AdminRequest,
  ) {
    const photo = await this.prisma.directoryPhoto.findFirst({
      where: { id: photoId, entryId: id },
    });
    if (!photo) throw new NotFoundException('Foto no encontrada');
    await this.prisma.directoryPhoto.delete({ where: { id: photoId } });
    await this.prisma.auditLog.create({
      data: {
        actorId: req.admin.sub,
        actorEmail: req.admin.email,
        action: 'ELIMINAR_FOTO_DIRECTORIO',
        detail: { entryId: id, photoId },
      },
    });
    return { ok: true };
  }

  @Get('corrections/pending')
  corrections() {
    return this.prisma.directoryCorrection.findMany({
      where: { status: 'PENDIENTE' },
      orderBy: { createdAt: 'desc' },
      include: { entry: { select: { name: true, category: true } } },
    });
  }

  @Post('corrections/:id/resolve')
  async resolveCorrection(@Param('id') id: string, @Req() req: AdminRequest) {
    const found = await this.prisma.directoryCorrection.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!found) throw new NotFoundException('Corrección no encontrada');
    return this.withAudit(req, 'RESOLVER_CORRECCION', () =>
      this.prisma.directoryCorrection.update({
        where: { id },
        data: { status: 'RESUELTA' },
      }),
    );
  }

  private async ensureExists(id: string) {
    const found = await this.prisma.directoryEntry.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!found) throw new NotFoundException('Entidad no encontrada');
  }

  private async withAudit<T>(
    req: AdminRequest,
    action: string,
    fn: () => Promise<T>,
  ): Promise<T> {
    const result = await fn();
    await this.prisma.auditLog.create({
      data: {
        actorId: req.admin.sub,
        actorEmail: req.admin.email,
        action,
        detail: { result: JSON.parse(JSON.stringify(result)) },
      },
    });
    return result;
  }
}
