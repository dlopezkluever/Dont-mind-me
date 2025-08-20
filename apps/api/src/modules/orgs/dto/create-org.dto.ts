import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class CreateOrgDto {
  // Allow additionalProperties in OpenAPI to avoid breaking changes when relaxing schema
  [key: string]: any;

  @ApiPropertyOptional({ description: 'Organization name. If omitted, a default name will be assigned', example: 'Columbus Appliances' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @ApiPropertyOptional({ description: 'Industry vertical, e.g., Healthcare', example: 'Healthcare' })
  @IsOptional()
  @IsString()
  industry?: string;

  @ApiPropertyOptional({ description: 'Business type, e.g., LLC', example: 'LLC' })
  @IsOptional()
  @IsString()
  businessType?: string;

  @ApiPropertyOptional({ description: 'Brief business description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Website URL', example: 'https://yourwebsite.com' })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional({ description: 'Optional E.164 phone number to attach as initial voice+sms channel', example: '+15551234567' })
  @IsOptional()
  @IsString()
  @Matches(/^\+[1-9]\d{7,19}$/, { message: 'phoneNumber must be E.164' })
  phoneNumber?: string;
}
