import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateCaseAssignmentDto {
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
  note?: string;
}
