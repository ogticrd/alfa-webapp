import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EvidenceReviewStatus } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateEvidenceReviewDto {
  @IsEnum(EvidenceReviewStatus)
  @ApiProperty({ enum: EvidenceReviewStatus })
  status!: EvidenceReviewStatus;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  comment?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @ApiPropertyOptional()
  sort_order?: number;
}
