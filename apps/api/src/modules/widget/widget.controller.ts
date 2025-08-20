import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  UseGuards,
  Req,
  Headers,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiHeader,
} from '@nestjs/swagger';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { OrgAccessGuard } from '../../common/guards/org-access.guard';import { WidgetService } from './widget.service';
import {
  WidgetConfigDto,
  CreateWidgetConfigDto,
  WidgetMessageDto,
  WidgetResponseDto,
  WidgetInitDto,
  WidgetSessionDto,
  WidgetEmbedCodeDto,
  WidgetAnalyticsDto,
} from './dto/widget.dto';

@ApiTags('Widget')
@Controller('widget')
export class WidgetController {
  constructor(private readonly widgetService: WidgetService) {}

  // Public endpoints (no auth required for widget usage)
  @Post('init')
  @ApiOperation({ summary: 'Initialize widget session' })
  @ApiOkResponse({ type: WidgetSessionDto })
  async initWidget(@Body() dto: WidgetInitDto): Promise<WidgetSessionDto> {
    return this.widgetService.initializeWidget(
      dto.apiKey,
      dto.domain,
      dto.sessionId,
      dto.visitor,
    );
  }

  @Post('message')
  @ApiOperation({ summary: 'Send message from widget' })
  @ApiOkResponse({ type: WidgetResponseDto })
  async sendMessage(
    @Headers('x-widget-key') apiKey: string,
    @Body() dto: WidgetMessageDto,
  ): Promise<WidgetResponseDto> {
    // Validate API key (simplified - in production, do proper validation)
    if (!apiKey) {
      throw new Error('Missing widget API key');
    }

    return this.widgetService.handleMessage(
      dto.sessionId,
      dto.message,
      dto.visitor,
      dto.pageUrl,
    );
  }

  // Admin endpoints (require authentication)
  @Get('config')
  @ApiOperation({ summary: 'Get widget configuration' })
  @ApiBearerAuth()
  @UseGuards(BearerAuthGuard, OrgAccessGuard)
  @ApiOkResponse({ type: WidgetConfigDto })
  async getConfig(@Req() req: any): Promise<WidgetConfigDto> {
    const organizationId = req.organizationId;
    return this.widgetService.getWidgetConfig(organizationId);
  }

  @Post('config')
  @ApiOperation({ summary: 'Create widget configuration' })
  @ApiBearerAuth()
  @UseGuards(BearerAuthGuard, OrgAccessGuard)
  @ApiOkResponse({ type: WidgetConfigDto })
  async createConfig(
    @Req() req: any,
    @Body() dto: CreateWidgetConfigDto,
  ): Promise<WidgetConfigDto> {
    const organizationId = req.organizationId;
    return this.widgetService.createWidgetConfig(
      organizationId,
      dto.title,
      dto.welcomeMessage,
      dto.primaryColor,
      dto.position,
      dto.allowedDomains,
      dto.enableAI,
    );
  }

  @Put('config')
  @ApiOperation({ summary: 'Update widget configuration' })
  @ApiBearerAuth()
  @UseGuards(BearerAuthGuard, OrgAccessGuard)
  @ApiOkResponse({ type: WidgetConfigDto })
  async updateConfig(
    @Req() req: any,
    @Body() dto: Partial<CreateWidgetConfigDto>,
  ): Promise<WidgetConfigDto> {
    const organizationId = req.organizationId;
    return this.widgetService.updateWidgetConfig(organizationId, dto);
  }

  @Get('embed-code')
  @ApiOperation({ summary: 'Get widget embed code' })
  @ApiBearerAuth()
  @UseGuards(BearerAuthGuard, OrgAccessGuard)
  @ApiOkResponse({ type: WidgetEmbedCodeDto })
  async getEmbedCode(@Req() req: any): Promise<WidgetEmbedCodeDto> {
    const organizationId = req.organizationId;
    return this.widgetService.getEmbedCode(organizationId);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get widget usage analytics' })
  @ApiBearerAuth()
  @UseGuards(BearerAuthGuard, OrgAccessGuard)
  @ApiOkResponse({ type: WidgetAnalyticsDto })
  async getAnalytics(@Req() req: any): Promise<WidgetAnalyticsDto> {
    const organizationId = req.organizationId;
    return this.widgetService.getAnalytics(organizationId);
  }
}