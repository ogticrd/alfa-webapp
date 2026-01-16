import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PublicState } from '@prisma/client';

export class PublicReportsQueryDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'abuse' })
  type?: string;

  @IsOptional()
  @IsEnum(PublicState)
  @ApiPropertyOptional({ example: 'received', enum: PublicState })
  public_state?: PublicState;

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
