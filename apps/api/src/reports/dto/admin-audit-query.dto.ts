import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class AdminAuditQueryDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'uuid' })
  report_id?: string;
}
