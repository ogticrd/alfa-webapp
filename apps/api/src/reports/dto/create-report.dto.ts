import {
  IsBoolean,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReportDto {
  @IsString()
  @ApiProperty({ example: 'abuse' })
  type!: string;

  @IsString()
  @MinLength(10)
  @ApiProperty({ example: 'Report details for testing' })
  description!: string;

  @IsString()
  @ApiProperty({ example: 'Street 123' })
  location_text!: string;

  @IsNumber()
  @ApiProperty({ example: -12.05 })
  location_lat!: number;

  @IsNumber()
  @ApiProperty({ example: -77.03 })
  location_lng!: number;

  @IsOptional()
  @IsEmail()
  @ApiPropertyOptional({ example: 'a@b.com' })
  contact_email?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: '+519999999' })
  contact_whatsapp?: string;

  @IsBoolean()
  @ApiProperty({ example: true })
  contact_consent!: boolean;
}
