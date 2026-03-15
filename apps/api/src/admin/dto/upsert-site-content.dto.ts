import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class UpsertSiteContentDto {
  @IsString()
  @ApiProperty()
  title!: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  description?: string;

  @IsObject()
  @ApiProperty()
  payload!: Record<string, unknown>;
}
