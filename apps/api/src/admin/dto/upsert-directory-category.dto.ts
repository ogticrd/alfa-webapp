import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class UpsertDirectoryCategoryDto {
  @IsString()
  @ApiProperty()
  slug!: string;

  @IsString()
  @ApiProperty()
  name!: string;

  @IsString()
  @ApiProperty()
  description!: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  image?: string;

  @IsOptional()
  @IsObject()
  @ApiPropertyOptional()
  payload?: Record<string, unknown>;
}
