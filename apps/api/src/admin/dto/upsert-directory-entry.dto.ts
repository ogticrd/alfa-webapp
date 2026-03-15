import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpsertDirectoryEntryDto {
  @IsString()
  @ApiProperty()
  category_id!: string;

  @IsString()
  @ApiProperty()
  name!: string;

  @IsString()
  @ApiProperty()
  description!: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  status_label?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  region?: string;

  @IsString()
  @ApiProperty()
  address!: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  phone?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  hours?: string;

  @IsOptional()
  @IsArray()
  @ApiPropertyOptional({ type: [String] })
  services?: string[];

  @IsOptional()
  @IsArray()
  @ApiPropertyOptional({ type: [String] })
  animals?: string[];

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  image?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  website?: string;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional()
  is_featured?: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional()
  is_active?: boolean;
}
