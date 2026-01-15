import { IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateOperationalStateDto {
  @IsIn(['in_progress', 'resolved', 'unresolved'])
  @ApiProperty({ example: 'resolved' })
  operational_state!: 'in_progress' | 'resolved' | 'unresolved';
}
