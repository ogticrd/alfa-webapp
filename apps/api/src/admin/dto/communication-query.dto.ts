import { ApiPropertyOptional } from '@nestjs/swagger';
import { CommunicationStatus, NotificationChannel } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CommunicationQueryDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  report_id?: string;

  @IsOptional()
  @IsEnum(NotificationChannel)
  @ApiPropertyOptional({ enum: NotificationChannel })
  channel?: NotificationChannel;

  @IsOptional()
  @IsEnum(CommunicationStatus)
  @ApiPropertyOptional({ enum: CommunicationStatus })
  status?: CommunicationStatus;
}
