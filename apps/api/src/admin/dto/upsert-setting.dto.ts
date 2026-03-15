import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsString } from 'class-validator';

export class UpsertSettingDto {
  @IsString()
  @ApiProperty()
  label!: string;

  @IsObject()
  @ApiProperty()
  value!: Record<string, unknown>;
}
