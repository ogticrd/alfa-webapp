import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class AdminReportsQueryDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'pending' })
  approval_state?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'in_progress' })
  operational_state?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'abuse' })
  type?: string;
}
