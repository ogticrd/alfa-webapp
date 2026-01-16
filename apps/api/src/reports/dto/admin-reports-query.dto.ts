import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ApprovalState, OperationalState } from '@prisma/client';

export class AdminReportsQueryDto {
  @IsOptional()
  @IsEnum(ApprovalState)
  @ApiPropertyOptional({ example: 'pending', enum: ApprovalState })
  approval_state?: ApprovalState;

  @IsOptional()
  @IsEnum(OperationalState)
  @ApiPropertyOptional({ example: 'in_progress', enum: OperationalState })
  operational_state?: OperationalState;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'abuse' })
  type?: string;
}
