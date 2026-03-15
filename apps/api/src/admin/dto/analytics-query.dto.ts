import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class AnalyticsQueryDto {
  @IsOptional()
  @IsDateString()
  @ApiPropertyOptional()
  from?: string;

  @IsOptional()
  @IsDateString()
  @ApiPropertyOptional()
  to?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  area_id?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  owner_id?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  type?: string;
}
