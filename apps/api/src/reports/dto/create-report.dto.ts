import {
  IsBoolean,
  IsEmail,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateReportDto {
  @IsString()
  @ApiProperty({ example: 'abuse' })
  type!: string;

  @IsString()
  @MinLength(10)
  @ApiProperty({ example: 'Report details for testing' })
  description!: string;

  @IsString()
  @MinLength(2)
  @ApiProperty({ example: 'Street 123' })
  location_text!: string;

  @Type(() => Number)
  @IsNumber()
  @IsLatitude()
  @ApiProperty({ example: -12.05 })
  location_lat!: number;

  @Type(() => Number)
  @IsNumber()
  @IsLongitude()
  @ApiProperty({ example: -77.03 })
  location_lng!: number;

  @IsOptional()
  @IsEmail()
  @ApiPropertyOptional({ example: 'a@b.com' })
  contact_email?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\+?[0-9]{7,15}$/)
  @ApiPropertyOptional({ example: '+519999999' })
  contact_whatsapp?: string;

  @IsBoolean()
  @ApiProperty({ example: true })
  contact_consent!: boolean;
}
