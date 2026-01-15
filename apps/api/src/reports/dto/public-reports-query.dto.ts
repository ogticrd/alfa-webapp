import { IsDateString, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class PublicReportsQueryDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'abuse' })
  type?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'received' })
  public_state?: string;

  @IsOptional()
  @IsDateString()
  @ApiPropertyOptional({ example: '2026-01-01' })
  date_from?: string;

  @IsOptional()
  @IsDateString()
  @ApiPropertyOptional({ example: '2026-01-31' })
  date_to?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'Miraflores' })
  area?: string;
}
