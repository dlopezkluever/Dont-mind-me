import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { OrgAccessGuard } from '../../common/guards/org-access.guard';import { TemplatesService } from './templates.service';
import {
  TemplateDto,
  CreateTemplateDto,
  UpdateTemplateDto,
  UseTemplateDto,
  TemplateResponseDto,
  TemplateInsightsDto,
} from './dto/template.dto';

@ApiTags('Templates')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  @ApiOperation({ summary: 'List message templates' })
  @ApiQuery({ name: 'category', required: false, enum: ['greeting', 'response', 'followup', 'closing', 'custom'] })
  @ApiQuery({ name: 'channel', required: false, enum: ['sms', 'email', 'social', 'widget'] })
  @ApiQuery({ name: 'tag', required: false })
  @ApiQuery({ name: 'active', required: false, type: Boolean })
  @ApiOkResponse({ type: [TemplateDto] })
  async listTemplates(
    @Req() req: any,
    @Query('category') category?: string,
    @Query('channel') channel?: string,
    @Query('tag') tag?: string,
    @Query('active') active?: string,
  ): Promise<TemplateDto[]> {
    const organizationId = req.organizationId;
    return this.templatesService.listTemplates(
      organizationId,
      category,
      channel,
      tag,
      active === 'true' ? true : active === 'false' ? false : undefined,
    );
  }

  @Get('defaults')
  @ApiOperation({ summary: 'Get default template suggestions' })
  @ApiOkResponse({ type: [TemplateDto] })
  async getDefaultTemplates(): Promise<Partial<TemplateDto>[]> {
    return this.templatesService.getDefaultTemplates();
  }

  @Get('insights')
  @ApiOperation({ summary: 'Get template usage insights' })
  @ApiOkResponse({ type: TemplateInsightsDto })
  async getInsights(@Req() req: any): Promise<TemplateInsightsDto> {
    const organizationId = req.organizationId;
    return this.templatesService.getTemplateInsights(organizationId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new template' })
  @ApiOkResponse({ type: TemplateDto })
  async createTemplate(
    @Req() req: any,
    @Body() dto: CreateTemplateDto,
  ): Promise<TemplateDto> {
    const organizationId = req.organizationId;
    const userId = req.user?.sub;
    return this.templatesService.createTemplate(
      organizationId,
      dto.name,
      dto.category,
      dto.content,
      dto.tags,
      dto.channels,
      userId,
    );
  }

  @Post('use')
  @ApiOperation({ summary: 'Use a template with variable substitution' })
  @ApiOkResponse({ type: TemplateResponseDto })
  async useTemplate(
    @Req() req: any,
    @Body() dto: UseTemplateDto,
  ): Promise<TemplateResponseDto> {
    const organizationId = req.organizationId;
    return this.templatesService.useTemplate(
      organizationId,
      dto.templateId,
      dto.variables,
      dto.trackUsage,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get template by ID' })
  @ApiParam({ name: 'id', description: 'Template ID' })
  @ApiOkResponse({ type: TemplateDto })
  async getTemplateById(
    @Req() req: any,
    @Param('id') templateId: string,
  ): Promise<TemplateDto> {
    const organizationId = req.organizationId;
    return this.templatesService.getTemplateById(organizationId, templateId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a template' })
  @ApiParam({ name: 'id', description: 'Template ID' })
  @ApiOkResponse({ type: TemplateDto })
  async updateTemplate(
    @Req() req: any,
    @Param('id') templateId: string,
    @Body() dto: UpdateTemplateDto,
  ): Promise<TemplateDto> {
    const organizationId = req.organizationId;
    return this.templatesService.updateTemplate(organizationId, templateId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a template' })
  @ApiParam({ name: 'id', description: 'Template ID' })
  async deleteTemplate(
    @Req() req: any,
    @Param('id') templateId: string,
  ) {
    const organizationId = req.organizationId;
    return this.templatesService.deleteTemplate(organizationId, templateId);
  }
}