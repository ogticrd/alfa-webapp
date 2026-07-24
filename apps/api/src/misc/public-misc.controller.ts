import {
  Body,
  Controller,
  HttpCode,
  Post,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';

class CedulaDto {
  @IsString()
  @MinLength(6)
  @MaxLength(20)
  cedula!: string;
}

class ContactMessageDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  message!: string;
}

class SuggestionDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name!: string;

  @IsOptional()
  @IsIn(['ALBERGUE', 'CLINICA', 'REFUGIO_ADOPCION', 'OTRO'])
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  contact?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  message?: string;
}

@Controller('public')
export class PublicMiscController {
  constructor(private readonly prisma: PrismaService) {}

  // Validación de cédula: sin servicio externo configurado responde
  // "no disponible" y el wizard cae al flujo E2 (nombre manual).
  @Post('cedula/validate')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async validateCedula(@Body() dto: CedulaDto) {
    const url = process.env.CEDULA_API_URL;
    if (!url) {
      throw new ServiceUnavailableException(
        'La validación de cédula no está disponible en este momento. Puedes escribir tu nombre manualmente.',
      );
    }
    try {
      const res = await fetch(`${url}?cedula=${encodeURIComponent(dto.cedula)}`, {
        headers: process.env.CEDULA_API_KEY
          ? { Authorization: `Bearer ${process.env.CEDULA_API_KEY}` }
          : undefined,
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`upstream ${res.status}`);
      const data = (await res.json()) as { fullName?: string; nombre?: string };
      return { fullName: data.fullName ?? data.nombre ?? null };
    } catch {
      throw new ServiceUnavailableException(
        'La validación de cédula no está disponible en este momento. Puedes escribir tu nombre manualmente.',
      );
    }
  }

  @Post('contact-messages')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async contactMessage(@Body() dto: ContactMessageDto) {
    await this.prisma.contactMessage.create({
      data: { email: dto.email, message: dto.message },
    });
    return { ok: true, message: 'Gracias, te responderemos a la brevedad.' };
  }

  @Post('institution-suggestions')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async suggestion(@Body() dto: SuggestionDto) {
    await this.prisma.institutionSuggestion.create({
      data: {
        name: dto.name,
        category: dto.category,
        contact: dto.contact,
        message: dto.message,
      },
    });
    return { ok: true, message: 'Gracias por tu recomendación.' };
  }
}
