import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  ApprovalState,
  CasePriority,
  EvidenceReviewStatus,
  OperationalState,
  WorkflowStage,
} from '@prisma/client';
import { IsBooleanString, IsEnum, IsOptional, IsString } from 'class-validator';

export class CaseQueryDto {
  @IsOptional()
  @IsEnum(WorkflowStage)
  @ApiPropertyOptional({ enum: WorkflowStage })
  workflow_stage?: WorkflowStage;

  @IsOptional()
  @IsEnum(CasePriority)
  @ApiPropertyOptional({ enum: CasePriority })
  priority?: CasePriority;

  @IsOptional()
  @IsEnum(ApprovalState)
  @ApiPropertyOptional({ enum: ApprovalState })
  approval_state?: ApprovalState;

  @IsOptional()
  @IsEnum(OperationalState)
  @ApiPropertyOptional({ enum: OperationalState })
  operational_state?: OperationalState;

  @IsOptional()
  @IsEnum(EvidenceReviewStatus)
  @ApiPropertyOptional({ enum: EvidenceReviewStatus })
  evidence_status?: EvidenceReviewStatus;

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

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  q?: string;

  @IsOptional()
  @IsBooleanString()
  @ApiPropertyOptional({ example: 'true' })
  overdue?: string;
}
