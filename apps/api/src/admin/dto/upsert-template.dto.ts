import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationChannel } from '@prisma/client';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';

export class UpsertTemplateDto {
  @IsString()
  @ApiProperty()
  name!: string;

  @IsEnum(NotificationChannel)
  @ApiProperty({ enum: NotificationChannel })
  channel!: NotificationChannel;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  subject?: string;

  @IsString()
  @ApiProperty()
  body!: string;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional()
  is_active?: boolean;
}
