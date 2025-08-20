import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray, IsBoolean, IsEnum } from 'class-validator';

export class TemplateDto {
  @ApiProperty({ description: 'Template ID' })
  id!: string;

  @ApiProperty({ description: 'Organization ID' })
  organizationId!: string;

  @ApiProperty({ description: 'Template name' })
  name!: string;

  @ApiProperty({ description: 'Template category', enum: ['greeting', 'response', 'followup', 'closing', 'custom'] })
  category!: 'greeting' | 'response' | 'followup' | 'closing' | 'custom';

  @ApiProperty({ description: 'Template content with variables' })
  content!: string;

  @ApiProperty({ description: 'Available variables', type: [String] })
  variables!: string[];

  @ApiProperty({ description: 'Tags for organization', type: [String] })
  tags!: string[];

  @ApiProperty({ description: 'Channel applicability', type: [String] })
  channels!: Array<'sms' | 'email' | 'social' | 'widget'>;

  @ApiProperty({ description: 'Usage count' })
  usageCount!: number

  @ApiProperty({ description: 'Last used date', required: false })
  lastUsedAt?: Date

  @ApiProperty({ description: 'Is active' })
  isActive!: boolean

  @ApiProperty({ description: 'Created by user ID', required: false })
  createdBy?: string;

  @ApiProperty({ description: 'Created date' })
  createdAt!: Date

  @ApiProperty({ description: 'Updated date' })
  updatedAt!: Date
}

export class CreateTemplateDto {
  @ApiProperty({ description: 'Template name' })
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Template category', enum: ['greeting', 'response', 'followup', 'closing', 'custom'] })
  @IsEnum(['greeting', 'response', 'followup', 'closing', 'custom'])
  category!: 'greeting' | 'response' | 'followup' | 'closing' | 'custom';

  @ApiProperty({ description: 'Template content with variables (e.g., {{name}}, {{date}})' })
  @IsString()
  content!: string;

  @ApiProperty({ description: 'Tags for organization', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ description: 'Channel applicability', type: [String], required: false })
  @IsOptional()
  @IsArray()
  channels?: Array<'sms' | 'email' | 'social' | 'widget'>;
}

export class UpdateTemplateDto {
  @ApiProperty({ description: 'Template name', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Template content', required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ description: 'Tags', type: [String], required: false })
  @IsOptional()
  @IsArray()
  tags?: string[];

  @ApiProperty({ description: 'Channels', type: [String], required: false })
  @IsOptional()
  @IsArray()
  channels?: Array<'sms' | 'email' | 'social' | 'widget'>;

  @ApiProperty({ description: 'Active status', required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}

export class UseTemplateDto {
  @ApiProperty({ description: 'Template ID to use' })
  @IsString()
  templateId!: string;

  @ApiProperty({ description: 'Variable values to substitute' })
  variables!: Record<string, string>;

  @ApiProperty({ description: 'Track usage', default: true })
  @IsOptional()
  @IsBoolean()
  trackUsage?: boolean
}

export class TemplateResponseDto {
  @ApiProperty({ description: 'Processed template content' })
  content!: string;

  @ApiProperty({ description: 'Original template ID' })
  templateId!: string;

  @ApiProperty({ description: 'Variables that were substituted' })
  substitutedVariables!: Record<string, string>;

  @ApiProperty({ description: 'Missing variables that need values' })
  missingVariables!: string[];
}

export class TemplateCategoryDto {
  @ApiProperty({ description: 'Category name' })
  category!: string;

  @ApiProperty({ description: 'Number of templates in category' })
  count!: number

  @ApiProperty({ description: 'Most used template in category', required: false })
  mostUsed?: {
    id: string;
    name: string;
    usageCount: number;
  };
}

export class TemplateInsightsDto {
  @ApiProperty({ description: 'Total templates' })
  totalTemplates!: number

  @ApiProperty({ description: 'Active templates' })
  activeTemplates!: number

  @ApiProperty({ description: 'Templates by category', type: [TemplateCategoryDto] })
  byCategory!: TemplateCategoryDto[];

  @ApiProperty({ description: 'Most used templates', type: [Object] })
  mostUsed!: Array<{
    id: string;
    name: string;
    usageCount: number;
    lastUsedAt: Date;
  }>;

  @ApiProperty({ description: 'Least used templates', type: [Object] })
  leastUsed!: Array<{
    id: string;
    name: string;
    usageCount: number;
    lastUsedAt?: Date;
  }>;

  @ApiProperty({ description: 'Average response time when using templates (seconds)' })
  avgResponseTimeWithTemplates!: number

  @ApiProperty({ description: 'Average response time without templates (seconds)' })
  avgResponseTimeWithoutTemplates!: number
}