import { ApiProperty } from '@nestjs/swagger';
import { CasePriority } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional } from 'class-validator';

export class UpdateCasePriorityDto {
  @IsEnum(CasePriority)
  @ApiProperty({ enum: CasePriority })
  priority!: CasePriority;

  @IsOptional()
  @IsDateString()
  @ApiProperty({ required: false, example: '2026-03-20T12:00:00.000Z' })
  sla_due_at?: string;
}
