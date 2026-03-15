import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateCaseNoteDto {
  @IsString()
  @MinLength(2)
  @ApiProperty()
  body!: string;
}
