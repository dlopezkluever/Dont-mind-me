import {
  Controller,
  Get,
  Post,
  Query,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { OrgAccessGuard } from '../../common/guards/org-access.guard';import { AnalyticsService } from './analytics.service';
import {
  ResponseTimeMetricsDto,
  ConversionMetricsDto,
  TrendAnalyticsDto,
  ChannelPerformanceDto,
  AgentPerformanceDto,
  CustomerInsightsDto,
  ReportGenerationDto,
} from './dto/analytics.dto';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('response-time')
  @ApiOperation({ summary: 'Get response time metrics' })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  @ApiOkResponse({ type: ResponseTimeMetricsDto })
  async getResponseTimeMetrics(
    @Req() req: any,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<ResponseTimeMetricsDto> {
    const organizationId = req.organizationId;
    return this.analyticsService.getResponseTimeMetrics(
      organizationId,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get('conversion')
  @ApiOperation({ summary: 'Get lead conversion metrics' })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  @ApiOkResponse({ type: ConversionMetricsDto })
  async getConversionMetrics(
    @Req() req: any,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<ConversionMetricsDto> {
    const organizationId = req.organizationId;
    return this.analyticsService.getConversionMetrics(
      organizationId,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get trend analytics over time' })
  @ApiQuery({ name: 'days', required: false, type: Number, description: 'Number of days to analyze (default 30)' })
  @ApiOkResponse({ type: TrendAnalyticsDto })
  async getTrendAnalytics(
    @Req() req: any,
    @Query('days') days?: number,
  ): Promise<TrendAnalyticsDto> {
    const organizationId = req.organizationId;
    return this.analyticsService.getTrendAnalytics(organizationId, days || 30);
  }

  @Get('channels')
  @ApiOperation({ summary: 'Get performance metrics by channel' })
  @ApiOkResponse({ type: [ChannelPerformanceDto] })
  async getChannelPerformance(@Req() req: any): Promise<ChannelPerformanceDto[]> {
    const organizationId = req.organizationId;
    return this.analyticsService.getChannelPerformance(organizationId);
  }

  @Get('agents')
  @ApiOperation({ summary: 'Get agent performance metrics' })
  @ApiOkResponse({ type: [AgentPerformanceDto] })
  async getAgentPerformance(@Req() req: any): Promise<AgentPerformanceDto[]> {
    const organizationId = req.organizationId;
    return this.analyticsService.getAgentPerformance(organizationId);
  }

  @Get('customers')
  @ApiOperation({ summary: 'Get customer insights and segmentation' })
  @ApiOkResponse({ type: CustomerInsightsDto })
  async getCustomerInsights(@Req() req: any): Promise<CustomerInsightsDto> {
    const organizationId = req.organizationId;
    return this.analyticsService.getCustomerInsights(organizationId);
  }

  @Post('generate-report')
  @ApiOperation({ summary: 'Generate and export analytics report' })
  async generateReport(
    @Req() req: any,
    @Body() dto: ReportGenerationDto,
  ) {
    const organizationId = req.organizationId;
    
    // In production, this would generate actual reports in the requested format
    // and optionally email them to the specified address
    
    return {
      message: `Report generation queued`,
      reportId: `report_${Date.now()}`,
      format: dto.format,
      emailTo: dto.emailTo,
      estimatedTime: '5 minutes',
    };
  }
}