import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class UpdateCaseSlaDto {
  @IsOptional()
  @IsDateString()
  @ApiProperty({ required: false, example: '2026-03-20T12:00:00.000Z' })
  sla_due_at?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  resolution_summary?: string;
}
