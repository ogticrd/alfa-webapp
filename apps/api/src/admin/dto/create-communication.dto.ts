import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationChannel } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateCommunicationDto {
  @IsString()
  @ApiProperty()
  report_id!: string;

  @IsEnum(NotificationChannel)
  @ApiProperty({ enum: NotificationChannel })
  channel!: NotificationChannel;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  template_id?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  destination?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  subject?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  body?: string;
}
