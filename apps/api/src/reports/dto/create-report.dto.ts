import {
  IsBoolean,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateReportDto {
  @IsString()
  type!: string;

  @IsString()
  @MinLength(10)
  description!: string;

  @IsString()
  location_text!: string;

  @IsNumber()
  location_lat!: number;

  @IsNumber()
  location_lng!: number;

  @IsOptional()
  @IsEmail()
  contact_email?: string;

  @IsOptional()
  @IsString()
  contact_whatsapp?: string;

  @IsBoolean()
  contact_consent!: boolean;
}
