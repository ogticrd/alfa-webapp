import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export const REPORT_TYPES = [
  'ANIMAL_PERDIDO',
  'ANIMAL_ENCONTRADO',
  'MALTRATO',
  'EMERGENCIA',
  'SIN_HOGAR',
  'OTRO',
] as const;

export const OFFSPRING = ['SI', 'NO', 'NO_SE'] as const;

const toBool = ({ value }: { value: unknown }) =>
  value === true || value === 'true' || value === '1';

// Multipart: los campos llegan como strings; class-transformer los convierte.
export class CreateReportDto {
  @IsIn(REPORT_TYPES as unknown as string[])
  type!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  species?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  breed?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  color?: string;

  @IsOptional()
  @IsString()
  incidentAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  size?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  tagId?: string;

  @IsOptional()
  @IsIn(OFFSPRING as unknown as string[])
  hasOffspring?: string;

  @Type(() => Number)
  @IsLatitude()
  lat!: number;

  @Type(() => Number)
  @IsLongitude()
  lng!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  address!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  province?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  postalCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  reference?: string;

  @Transform(toBool)
  @IsBoolean()
  wantsNotifications = false;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  cedula?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  fullName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @Transform(toBool)
  @IsBoolean()
  consentAccepted = false;
}

export class PublicListQueryDto {
  @IsOptional()
  @IsIn(REPORT_TYPES as unknown as string[])
  type?: string;

  @IsOptional()
  @IsIn(['recibido', 'en_proceso', 'concluido', 'no_concluido'])
  state?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  zone?: string;

  @IsOptional()
  @IsString()
  dateFrom?: string;

  @IsOptional()
  @IsString()
  dateTo?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 20;
}

export class AdminListQueryDto {
  @IsOptional()
  @IsIn(['PENDIENTE', 'APROBADO', 'RECHAZADO'])
  approval?: string;

  @IsOptional()
  @IsIn(['EN_PROCESO', 'CONCLUIDO', 'NO_CONCLUIDO'])
  caseState?: string;

  @IsOptional()
  @IsIn(REPORT_TYPES as unknown as string[])
  type?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 20;
}

export class RejectDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class CaseStateDto {
  @IsIn(['EN_PROCESO', 'CONCLUIDO', 'NO_CONCLUIDO'])
  caseState!: string;
}
