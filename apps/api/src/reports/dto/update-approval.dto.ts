import { IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateApprovalDto {
  @IsIn(['pending', 'approved', 'rejected'])
  @ApiProperty({ example: 'approved' })
  approval_state!: 'pending' | 'approved' | 'rejected';
}
