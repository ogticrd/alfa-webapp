import { ApiProperty } from '@nestjs/swagger';
import { WorkflowStage } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateCaseWorkflowDto {
  @IsEnum(WorkflowStage)
  @ApiProperty({ enum: WorkflowStage })
  workflow_stage!: WorkflowStage;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  reason?: string;
}
