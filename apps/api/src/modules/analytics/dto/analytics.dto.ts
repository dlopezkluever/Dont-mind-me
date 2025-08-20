import { ApiProperty } from '@nestjs/swagger';

export class ResponseTimeMetricsDto {
  @ApiProperty({ description: 'Average response time in seconds' })
  averageResponseTime!: number

  @ApiProperty({ description: 'Median response time in seconds' })
  medianResponseTime!: number

  @ApiProperty({ description: 'Fastest response time in seconds' })
  minResponseTime!: number

  @ApiProperty({ description: 'Slowest response time in seconds' })
  maxResponseTime!: number

  @ApiProperty({ description: 'Percentage of messages responded to within 5 minutes' })
  within5Minutes!: number

  @ApiProperty({ description: 'Percentage of messages responded to within 1 hour' })
  within1Hour!: number

  @ApiProperty({ description: 'Total messages analyzed' })
  totalMessages!: number

  @ApiProperty({ description: 'Response time by hour of day', type: [Number] })
  byHourOfDay!: number[];

  @ApiProperty({ description: 'Response time by day of week' })
  byDayOfWeek!: {
    monday: number;
    tuesday: number;
    wednesday: number;
    thursday: number;
    friday: number;
    saturday: number;
    sunday: number;
  };
}

export class ConversionMetricsDto {
  @ApiProperty({ description: 'Total leads captured' })
  totalLeads!: number

  @ApiProperty({ description: 'Leads converted to customers' })
  convertedLeads!: number

  @ApiProperty({ description: 'Conversion rate percentage' })
  conversionRate!: number

  @ApiProperty({ description: 'Average time to conversion in hours' })
  avgTimeToConversion!: number

  @ApiProperty({ description: 'Conversion by source' })
  bySource!: {
    sms: number;
    voice: number;
    widget: number;
    facebook: number;
    instagram: number;
  };

  @ApiProperty({ description: 'Top conversion paths', type: [Object] })
  topPaths!: Array<{
    path: string;
    conversions: number;
    percentage: number;
  }>;

  @ApiProperty({ description: 'Lost opportunities' })
  lostOpportunities!: {
    total: number;
    reasons: Array<{
      reason: string;
      count: number;
    }>;
  };
}

export class TrendAnalyticsDto {
  @ApiProperty({ description: 'Date range' })
  dateRange!: {
    start: Date;
    end: Date;
  };

  @ApiProperty({ description: 'Call volume trends', type: [Object] })
  callVolume!: Array<{
    date: string;
    incoming: number;
    outgoing: number;
    missed: number;
  }>;

  @ApiProperty({ description: 'Message volume trends', type: [Object] })
  messageVolume!: Array<{
    date: string;
    sent: number;
    received: number;
  }>;

  @ApiProperty({ description: 'Review trends', type: [Object] })
  reviewTrends!: Array<{
    date: string;
    count: number;
    averageRating: number;
  }>;

  @ApiProperty({ description: 'Growth metrics' })
  growth!: {
    contacts: {
      current: number;
      previous: number;
      percentageChange: number;
    };
    conversations: {
      current: number;
      previous: number;
      percentageChange: number;
    };
    revenue: {
      current: number;
      previous: number;
      percentageChange: number;
    };
  };

  @ApiProperty({ description: 'Peak activity times' })
  peakTimes!: {
    busiestHour: number;
    busiestDay: string;
    quietestHour: number;
    quietestDay: string;
  };
}

export class ChannelPerformanceDto {
  @ApiProperty({ description: 'Channel name' })
  channel!: string;

  @ApiProperty({ description: 'Total interactions' })
  totalInteractions!: number

  @ApiProperty({ description: 'Response rate' })
  responseRate!: number

  @ApiProperty({ description: 'Average response time (seconds)' })
  avgResponseTime!: number

  @ApiProperty({ description: 'Customer satisfaction score' })
  satisfactionScore!: number

  @ApiProperty({ description: 'Conversion rate' })
  conversionRate!: number

  @ApiProperty({ description: 'Cost per interaction' })
  costPerInteraction!: number

  @ApiProperty({ description: 'Revenue generated' })
  revenueGenerated!: number

  @ApiProperty({ description: 'ROI percentage' })
  roi!: number
}

export class AgentPerformanceDto {
  @ApiProperty({ description: 'Agent ID' })
  agentId!: string;

  @ApiProperty({ description: 'Agent name' })
  agentName!: string;

  @ApiProperty({ description: 'Total interactions handled' })
  totalInteractions!: number

  @ApiProperty({ description: 'Average response time (seconds)' })
  avgResponseTime!: number

  @ApiProperty({ description: 'Average handle time (seconds)' })
  avgHandleTime!: number

  @ApiProperty({ description: 'Customer satisfaction score' })
  satisfactionScore!: number

  @ApiProperty({ description: 'First contact resolution rate' })
  firstContactResolution!: number

  @ApiProperty({ description: 'Active time (hours)' })
  activeTime!: number

  @ApiProperty({ description: 'Performance trend', enum: ['improving', 'stable', 'declining'] })
  trend!: 'improving' | 'stable' | 'declining';
}

export class CustomerInsightsDto {
  @ApiProperty({ description: 'Top customer segments', type: [Object] })
  segments!: Array<{
    name: string;
    size: number;
    value: number;
    characteristics: string[];
  }>;

  @ApiProperty({ description: 'Customer lifetime value distribution' })
  lifetimeValue!: {
    average: number;
    median: number;
    top10Percent: number;
    bottom10Percent: number;
  };

  @ApiProperty({ description: 'Churn analysis' })
  churn!: {
    rate: number;
    riskCustomers: number;
    predictedLoss: number;
    topReasons: string[];
  };

  @ApiProperty({ description: 'Engagement levels' })
  engagement!: {
    highly: number;
    moderately: number;
    low: number;
    inactive: number;
  };

  @ApiProperty({ description: 'Preferred communication channels' })
  preferredChannels!: {
    sms: number;
    voice: number;
    email: number;
    social: number;
  };
}

export class ReportGenerationDto {
  @ApiProperty({ description: 'Report type', enum: ['daily', 'weekly', 'monthly', 'custom'] })
  type!: 'daily' | 'weekly' | 'monthly' | 'custom';

  @ApiProperty({ description: 'Date range for custom reports', required: false })
  dateRange?: {
    start: Date;
    end: Date;
  };

  @ApiProperty({ description: 'Sections to include', type: [String] })
  sections!: Array<'response-time' | 'conversion' | 'trends' | 'channels' | 'agents' | 'customers'>;

  @ApiProperty({ description: 'Export format', enum: ['pdf', 'excel', 'csv', 'json'] })
  format!: 'pdf' | 'excel' | 'csv' | 'json';

  @ApiProperty({ description: 'Email address to send report', required: false })
  emailTo?: string;
}