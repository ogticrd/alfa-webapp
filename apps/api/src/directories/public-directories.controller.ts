import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Response } from 'express';
import { createReadStream, existsSync } from 'fs';
import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';

const CATEGORIES = ['ALBERGUE', 'CLINICA', 'REFUGIO_ADOPCION'] as const;

// Slugs públicos del sitemap del PDR -> categorías internas
const SLUG_TO_CATEGORY: Record<string, string> = {
  albergues: 'ALBERGUE',
  clinicas: 'CLINICA',
  'refugios-adopcion': 'REFUGIO_ADOPCION',
};

function resolveCategory(slug: string): string | null {
  const direct = SLUG_TO_CATEGORY[slug.toLowerCase()];
  if (direct) return direct;
  const upper = slug.toUpperCase().replace(/-/g, '_');
  return (CATEGORIES as readonly string[]).includes(upper) ? upper : null;
}

class CorrectionDto {
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  message!: string;

  @IsOptional()
  @IsEmail()
  contactEmail?: string;
}

const PUBLIC_SELECT = {
  id: true,
  category: true,
  name: true,
  description: true,
  phone: true,
  whatsapp: true,
  email: true,
  website: true,
  address: true,
  zone: true,
  lat: true,
  lng: true,
  hours: true,
  schedule: true,
  tags: true,
  updatedAt: true,
  photos: {
    select: { id: true },
    orderBy: { sortOrder: 'asc' as const },
  },
};

function withPhotoUrls<T extends { photos: { id: string }[] }>(entry: T) {
  return {
    ...entry,
    photos: entry.photos.map((p) => ({
      id: p.id,
      url: `/public/directories/photos/${p.id}`,
    })),
  };
}

@Controller('public/directories')
export class PublicDirectoriesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async hub() {
    const grouped = await this.prisma.directoryEntry.groupBy({
      by: ['category'],
      where: { active: true },
      _count: { _all: true },
    });
    return CATEGORIES.map((c) => ({
      category: c,
      count: grouped.find((g) => g.category === c)?._count._all ?? 0,
    }));
  }

  // Streaming público de fotos de directorio (contenido público, NO evidencia)
  @Get('photos/:photoId')
  async photo(@Param('photoId') photoId: string, @Res() res: Response) {
    const photo = await this.prisma.directoryPhoto.findUnique({
      where: { id: photoId },
    });
    if (!photo || !existsSync(photo.storagePath)) {
      res.status(404).json({ message: 'Foto no encontrada' });
      return;
    }
    res.setHeader('Content-Type', photo.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    createReadStream(photo.storagePath).pipe(res);
  }

  @Get(':category')
  async list(
    @Param('category') category: string,
    @Query('search') search?: string,
    @Query('zone') zone?: string,
    @Query('tag') tag?: string,
  ) {
    const cat = resolveCategory(category);
    if (!cat) throw new NotFoundException('Categoría no encontrada');
    const rows = await this.prisma.directoryEntry.findMany({
      where: {
        category: cat as never,
        active: true,
        ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
        ...(zone ? { zone: { contains: zone, mode: 'insensitive' } } : {}),
        ...(tag ? { tags: { has: tag } } : {}),
      },
      orderBy: { name: 'asc' },
      select: PUBLIC_SELECT,
    });
    return rows.map(withPhotoUrls);
  }

  @Get(':category/:id')
  async detail(@Param('category') category: string, @Param('id') id: string) {
    const cat = resolveCategory(category);
    if (!cat) throw new NotFoundException('Categoría no encontrada');
    const entry = await this.prisma.directoryEntry.findFirst({
      where: { id, category: cat as never, active: true },
      select: PUBLIC_SELECT,
    });
    if (!entry) throw new NotFoundException('Entidad no encontrada');
    return withPhotoUrls(entry);
  }

  @Post(':category/:id/corrections')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async correction(@Param('id') id: string, @Body() dto: CorrectionDto) {
    const entry = await this.prisma.directoryEntry.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!entry) throw new NotFoundException('Entidad no encontrada');
    await this.prisma.directoryCorrection.create({
      data: { entryId: id, message: dto.message, contactEmail: dto.contactEmail },
    });
    return { ok: true, message: 'Gracias, revisaremos la corrección.' };
  }
}
