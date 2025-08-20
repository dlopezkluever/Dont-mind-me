import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/providers/prisma.service';
import {
  TemplateDto,
  TemplateResponseDto,
  TemplateInsightsDto,
  TemplateCategoryDto,
} from './dto/template.dto';

@Injectable()
export class TemplatesService {
  private readonly logger = new Logger(TemplatesService.name);
  private templates: Map<string, any[]> = new Map(); // In production, use database table

  constructor(private readonly prisma: PrismaService) {}

  async listTemplates(
    organizationId: string,
    category?: string,
    channel?: string,
    tag?: string,
    active?: boolean,
  ): Promise<any[]> {
    // Get templates from in-memory storage
    let templates = this.templates.get(organizationId) || [];

    // Apply filters
    if (category) {
      templates = templates.filter((t: any) => t.category === category);
    }
    if (channel) {
      templates = templates.filter((t: any) => t.channels?.includes(channel));
    }
    if (tag) {
      templates = templates.filter((t: any) => t.tags?.includes(tag));
    }
    if (active !== undefined) {
      templates = templates.filter((t: any) => t.isActive === active);
    }

    return templates.map((t: any) => this.mapToDto(t, organizationId));
  }

  async getTemplateById(organizationId: string, templateId: string): Promise<any> {
    const templates = await this.listTemplates(organizationId, undefined, undefined, undefined, undefined);
    const template = templates.find((t: any) => t.id === templateId);

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    return template;
  }

  async createTemplate(
    organizationId: string,
    name: string,
    category: string,
    content: string,
    tags?: string[],
    channels?: string[],
    userId?: string,
  ): Promise<any> {
    // Extract variables from content
    const variables = this.extractVariables(content);

    const template = {
      id: `tpl_${Date.now()}`,
      organizationId,
      name,
      category,
      content,
      variables,
      tags: tags || [],
      channels: channels || ['sms', 'email', 'social', 'widget'],
      usageCount: 0,
      isActive: true,
      createdBy: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Get current templates
    const templates = this.templates.get(organizationId) || [];
    templates.push(template);
    
    // Store back in map
    this.templates.set(organizationId, templates);

    return this.mapToDto(template, organizationId);
  }

  async updateTemplate(
    organizationId: string,
    templateId: string,
    updates: any,
  ): Promise<any> {
    const templates = this.templates.get(organizationId) || [];
    const templateIndex = templates.findIndex((t: any) => t.id === templateId);

    if (templateIndex === -1) {
      throw new NotFoundException('Template not found');
    }

    // Update template
    if (updates.content) {
      updates.variables = this.extractVariables(updates.content);
    }

    templates[templateIndex] = {
      ...templates[templateIndex],
      ...updates,
      updatedAt: new Date(),
    };

    // Store back in map
    this.templates.set(organizationId, templates);

    return this.mapToDto(templates[templateIndex], organizationId);
  }

  async deleteTemplate(organizationId: string, templateId: string): Promise<void> {
    const templates = this.templates.get(organizationId) || [];
    const filteredTemplates = templates.filter((t: any) => t.id !== templateId);

    if (filteredTemplates.length === templates.length) {
      throw new NotFoundException('Template not found');
    }

    // Store back in map
    this.templates.set(organizationId, filteredTemplates);
  }

  async useTemplate(
    organizationId: string,
    templateId: string,
    variables: Record<string, string>,
    trackUsage: boolean = true,
  ): Promise<any> {
    // Get template
    const template = await this.getTemplateById(organizationId, templateId);

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    // Process template content
    let processedContent = template.content;
    const substitutedVariables: Record<string, string> = {};
    const missingVariables: string[] = [];

    // Replace variables
    template.variables.forEach((varName: string) => {
      const placeholder = `{{${varName}}}`;
      if (variables[varName]) {
        processedContent = processedContent.replace(
          new RegExp(placeholder, 'g'),
          variables[varName],
        );
        substitutedVariables[varName] = variables[varName];
      } else {
        missingVariables.push(varName);
      }
    });

    // Track usage if requested
    if (trackUsage) {
      await this.incrementUsageCount(organizationId, templateId);
    }

    return {
      content: processedContent,
      templateId,
      substitutedVariables,
      missingVariables,
    };
  }

  async getTemplateInsights(organizationId: string): Promise<any> {
    const templates = await this.listTemplates(organizationId, undefined, undefined, undefined, undefined);
    
    const activeTemplates = templates.filter((t: any) => t.isActive);
    
    // Group by category
    const categoryMap = new Map<string, any[]>();
    templates.forEach((t: any) => {
      if (!categoryMap.has(t.category)) {
        categoryMap.set(t.category, []);
      }
      categoryMap.get(t.category)?.push(t);
    });

    const byCategory: TemplateCategoryDto[] = Array.from(categoryMap.entries()).map(([category, tpls]) => {
      const sorted = tpls.sort((a, b) => b.usageCount - a.usageCount);
      return {
        category,
        count: tpls.length,
        mostUsed: sorted[0] ? {
          id: sorted[0].id,
          name: sorted[0].name,
          usageCount: sorted[0].usageCount,
        } : undefined,
      };
    });

    // Sort templates by usage
    const sortedByUsage = [...templates].sort((a: any, b: any) => b.usageCount - a.usageCount);
    
    return {
      totalTemplates: templates.length,
      activeTemplates: activeTemplates.length,
      byCategory,
      mostUsed: sortedByUsage.slice(0, 5).map((t: any) => ({
        id: t.id,
        name: t.name,
        usageCount: t.usageCount,
        lastUsedAt: t.lastUsedAt || new Date(),
      })),
      leastUsed: sortedByUsage.slice(-5).map((t: any) => ({
        id: t.id,
        name: t.name,
        usageCount: t.usageCount,
        lastUsedAt: t.lastUsedAt,
      })),
      avgResponseTimeWithTemplates: 60, // Mock 1 minute
      avgResponseTimeWithoutTemplates: 180, // Mock 3 minutes
    };
  }

  async getDefaultTemplates(): Promise<any[]> {
    // Return default templates that can be imported
    return [
      {
        name: 'Welcome Message',
        category: 'greeting',
        content: 'Hi {{name}}! Welcome to {{business}}. How can we help you today?',
        tags: ['welcome', 'greeting'],
        channels: ['sms', 'widget', 'social'],
      },
      {
        name: 'Appointment Confirmation',
        category: 'followup',
        content: 'Hi {{name}}, this is to confirm your appointment on {{date}} at {{time}}. Reply YES to confirm or RESCHEDULE to change.',
        tags: ['appointment', 'confirmation'],
        channels: ['sms', 'email'],
      },
      {
        name: 'Thank You',
        category: 'closing',
        content: 'Thank you for choosing {{business}}, {{name}}! We appreciate your business and look forward to serving you again.',
        tags: ['thank you', 'closing'],
        channels: ['sms', 'email', 'social'],
      },
      {
        name: 'Out of Office',
        category: 'response',
        content: "Thank you for your message. We're currently closed but will respond within {{response_time}} during our business hours: {{hours}}.",
        tags: ['ooo', 'after-hours'],
        channels: ['sms', 'widget', 'social'],
      },
      {
        name: 'Review Request',
        category: 'followup',
        content: "Hi {{name}}, we hope you enjoyed your recent visit! We'd love to hear about your experience. Please leave us a review: {{review_link}}",
        tags: ['review', 'feedback'],
        channels: ['sms', 'email'],
      },
    ];
  }

  private extractVariables(content: string): string[] {
    const regex = /\{\{(\w+)\}\}/g;
    const variables = new Set<string>();
    let match;
    
    while ((match = regex.exec(content)) !== null) {
      variables.add(match[1]);
    }
    
    return Array.from(variables);
  }

  private async incrementUsageCount(organizationId: string, templateId: string) {
    const templates = this.templates.get(organizationId) || [];
    const template = templates.find((t: any) => t.id === templateId);

    if (template) {
      template.usageCount = (template.usageCount || 0) + 1;
      template.lastUsedAt = new Date();

      // Store back in map
      this.templates.set(organizationId, templates);
    }
  }

  private mapToDto(template: any, organizationId: string): TemplateDto {
    return {
      id: template.id,
      organizationId,
      name: template.name,
      category: template.category,
      content: template.content,
      variables: template.variables || [],
      tags: template.tags || [],
      channels: template.channels || [],
      usageCount: template.usageCount || 0,
      lastUsedAt: template.lastUsedAt,
      isActive: template.isActive !== false,
      createdBy: template.createdBy,
      createdAt: template.createdAt,
      updatedAt: template.updatedAt,
    };
  }
}