import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { AgeGroup, Gender } from '~gen/prisma/enums';

export class GetProfileDto {
  @ApiProperty({ example: 'male', enum: Gender, required: false })
  @IsOptional()
  @Transform(({ value }) => value?.toLowerCase())
  @IsEnum(Gender)
  gender?: Gender

  @ApiProperty({ example: 'NG', required: false, description: 'ISO 3166-1 alpha-2 country code' })
  @IsOptional()
  @Transform(({ value }) => value?.toLowerCase())
  @IsString()
  @Length(2)
  country_id?: string

  @ApiProperty({ example: 'adult', enum: AgeGroup, required: false })
  @IsOptional()
  @Transform(({ value }) => value?.toLowerCase())
  @IsEnum(AgeGroup)
  age_group?: AgeGroup
}