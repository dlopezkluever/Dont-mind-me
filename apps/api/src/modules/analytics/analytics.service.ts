import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/providers/prisma.service';
import {
  ResponseTimeMetricsDto,
  ConversionMetricsDto,
  TrendAnalyticsDto,
  ChannelPerformanceDto,
  AgentPerformanceDto,
  CustomerInsightsDto,
} from './dto/analytics.dto';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getResponseTimeMetrics(
    organizationId: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<any> {
    const dateFilter = this.getDateFilter(startDate, endDate);
    
    // Get all message pairs (inbound followed by outbound)
    const messages = await this.prisma.message.findMany({
      where: {
        organizationId,
        createdAt: dateFilter,
      },
      orderBy: { createdAt: 'asc' },
    });

    const responseTimes: number[] = [];
    const responseByHour = new Array(24).fill(0);
    const responseByHourCount = new Array(24).fill(0);
    const responseByDay = {
      monday: { total: 0, count: 0 },
      tuesday: { total: 0, count: 0 },
      wednesday: { total: 0, count: 0 },
      thursday: { total: 0, count: 0 },
      friday: { total: 0, count: 0 },
      saturday: { total: 0, count: 0 },
      sunday: { total: 0, count: 0 },
    };

    // Calculate response times
    for (let i = 0; i < messages.length - 1; i++) {
      if (messages[i].direction === 'INBOUND' && messages[i + 1].direction === 'OUTBOUND') {
        const responseTime = (messages[i + 1].createdAt.getTime() - messages[i].createdAt.getTime()) / 1000;
        responseTimes.push(responseTime);
        
        const hour = messages[i].createdAt.getHours();
        responseByHour[hour] += responseTime;
        responseByHourCount[hour]++;
        
        const dayName = messages[i].createdAt.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
        const dayData = responseByDay[dayName as keyof typeof responseByDay];
        if (dayData) {
          dayData.total += responseTime;
          dayData.count++;
        }
      }
    }

    if (responseTimes.length === 0) {
      return this.getEmptyResponseMetrics();
    }

    // Calculate metrics
    responseTimes.sort((a, b) => a - b);
    const avg = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
    const median = responseTimes[Math.floor(responseTimes.length / 2)];
    const within5Min = responseTimes.filter(t => t <= 300).length / responseTimes.length * 100;
    const within1Hour = responseTimes.filter(t => t <= 3600).length / responseTimes.length * 100;

    // Calculate hourly averages
    const byHourOfDay = responseByHour.map((total, hour) => 
      responseByHourCount[hour] > 0 ? total / responseByHourCount[hour] : 0
    );

    // Calculate daily averages
    const byDayOfWeek = Object.entries(responseByDay).reduce((acc, [day, data]) => ({
      ...acc,
      [day]: data.count > 0 ? data.total / data.count : 0,
    }), {} as any);

    return {
      averageResponseTime: Math.round(avg),
      medianResponseTime: Math.round(median),
      minResponseTime: Math.round(responseTimes[0]),
      maxResponseTime: Math.round(responseTimes[responseTimes.length - 1]),
      within5Minutes: Math.round(within5Min),
      within1Hour: Math.round(within1Hour),
      totalMessages: messages.length,
      byHourOfDay,
      byDayOfWeek,
    };
  }

  async getConversionMetrics(
    organizationId: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<any> {
    const dateFilter = this.getDateFilter(startDate, endDate);
    
    // Get contacts created in period
    const contacts = await this.prisma.contact.findMany({
      where: {
        organizationId,
        createdAt: dateFilter,
      },
      include: {
        messages: {
          take: 1,
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    const totalLeads = contacts.length;
    
    // Mock conversion tracking (in production, would track actual conversions)
    const convertedLeads = Math.floor(totalLeads * 0.25); // 25% conversion rate
    const conversionRate = totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0;

    // Calculate conversion by source
    const bySource = {
      sms: Math.floor(convertedLeads * 0.4),
      voice: Math.floor(convertedLeads * 0.3),
      widget: Math.floor(convertedLeads * 0.15),
      facebook: Math.floor(convertedLeads * 0.1),
      instagram: Math.floor(convertedLeads * 0.05),
    };

    // Mock top conversion paths
    const topPaths = [
      { path: 'Widget → SMS → Call → Purchase', conversions: 45, percentage: 35 },
      { path: 'Call → SMS → Purchase', conversions: 32, percentage: 25 },
      { path: 'Facebook → Call → Purchase', conversions: 25, percentage: 20 },
    ];

    // Mock lost opportunities
    const lostOpportunities = {
      total: totalLeads - convertedLeads,
      reasons: [
        { reason: 'No response after initial contact', count: 45 },
        { reason: 'Price concerns', count: 30 },
        { reason: 'Competitor chosen', count: 20 },
        { reason: 'Not ready to purchase', count: 15 },
      ],
    };

    return {
      totalLeads,
      convertedLeads,
      conversionRate: Math.round(conversionRate),
      avgTimeToConversion: 72, // Mock 72 hours
      bySource,
      topPaths,
      lostOpportunities,
    };
  }

  async getTrendAnalytics(
    organizationId: string,
    days: number = 30,
  ): Promise<any> {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);
    const previousStartDate = new Date(startDate.getTime() - days * 24 * 60 * 60 * 1000);

    // Get data for trends
    const [calls, messages, reviews, contacts, previousContacts] = await Promise.all([
      this.prisma.call.findMany({
        where: {
          organizationId,
          createdAt: { gte: startDate, lte: endDate },
        },
      }),
      this.prisma.message.findMany({
        where: {
          organizationId,
          createdAt: { gte: startDate, lte: endDate },
        },
      }),
      this.prisma.review.findMany({
        where: {
          organizationId,
          createdAt: { gte: startDate, lte: endDate },
        },
      }),
      this.prisma.contact.count({
        where: {
          organizationId,
          createdAt: { gte: startDate, lte: endDate },
        },
      }),
      this.prisma.contact.count({
        where: {
          organizationId,
          createdAt: { gte: previousStartDate, lt: startDate },
        },
      }),
    ]);

    // Group by date
    const callVolume = this.groupByDate(calls, 'call');
    const messageVolume = this.groupByDate(messages, 'message');
    const reviewTrends = this.groupReviewsByDate(reviews);

    // Calculate growth metrics
    const currentConversations = new Set([
      ...calls.map(c => c.contactId),
      ...messages.map(m => m.contactId),
    ]).size;

    const growth = {
      contacts: {
        current: contacts,
        previous: previousContacts,
        percentageChange: previousContacts > 0 
          ? Math.round(((contacts - previousContacts) / previousContacts) * 100)
          : 100,
      },
      conversations: {
        current: currentConversations,
        previous: Math.floor(currentConversations * 0.8), // Mock previous
        percentageChange: 25, // Mock growth
      },
      revenue: {
        current: 50000, // Mock revenue
        previous: 40000,
        percentageChange: 25,
      },
    };

    // Calculate peak times
    const hourCounts = new Array(24).fill(0);
    const dayCounts: Record<string, number> = {};
    
    [...calls, ...messages].forEach(item => {
      hourCounts[item.createdAt.getHours()]++;
      const day = item.createdAt.toLocaleDateString('en-US', { weekday: 'long' });
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    });

    const busiestHour = hourCounts.indexOf(Math.max(...hourCounts));
    const quietestHour = hourCounts.indexOf(Math.min(...hourCounts));
    const sortedDays = Object.entries(dayCounts).sort((a, b) => b[1] - a[1]);

    return {
      dateRange: { start: startDate, end: endDate },
      callVolume,
      messageVolume,
      reviewTrends,
      growth,
      peakTimes: {
        busiestHour,
        busiestDay: sortedDays[0]?.[0] || 'Monday',
        quietestHour,
        quietestDay: sortedDays[sortedDays.length - 1]?.[0] || 'Sunday',
      },
    };
  }

  async getChannelPerformance(
    organizationId: string,
  ): Promise<ChannelPerformanceDto[]> {
    const channels = await this.prisma.channel.findMany({
      where: { organizationId },
      include: {
        messages: true,
        calls: true,
      },
    });

    return channels.map(channel => {
      const totalInteractions = channel.messages.length + channel.calls.length;
      const channelType = this.getChannelDisplayName(channel.type);

      return {
        channel: channelType,
        totalInteractions,
        responseRate: 85 + Math.random() * 10, // Mock 85-95%
        avgResponseTime: 300 + Math.random() * 600, // Mock 5-15 minutes
        satisfactionScore: 4 + Math.random() * 0.5, // Mock 4-4.5
        conversionRate: 20 + Math.random() * 10, // Mock 20-30%
        costPerInteraction: 0.5 + Math.random() * 2, // Mock $0.50-$2.50
        revenueGenerated: totalInteractions * (50 + Math.random() * 100), // Mock revenue
        roi: 200 + Math.random() * 300, // Mock 200-500% ROI
      };
    });
  }

  async getAgentPerformance(
    organizationId: string,
  ): Promise<AgentPerformanceDto[]> {
    const users = await this.prisma.organizationUser.findMany({
      where: { organizationId },
      include: {
        user: {
          include: {
            claimedCalls: true,
            answeredCalls: true,
          },
        },
      },
    });

    return users.map(ou => {
      const totalInteractions = ou.user.claimedCalls.length + ou.user.answeredCalls.length;
      const trend = Math.random() > 0.5 ? 'improving' : Math.random() > 0.5 ? 'stable' : 'declining';

      return {
        agentId: ou.user.id,
        agentName: ou.user.email,
        totalInteractions,
        avgResponseTime: 180 + Math.random() * 300, // Mock 3-8 minutes
        avgHandleTime: 300 + Math.random() * 600, // Mock 5-15 minutes
        satisfactionScore: 4 + Math.random() * 0.8, // Mock 4-4.8
        firstContactResolution: 70 + Math.random() * 20, // Mock 70-90%
        activeTime: totalInteractions * 0.25, // Mock hours
        trend: trend as any,
      };
    });
  }

  async getCustomerInsights(
    organizationId: string,
  ): Promise<any> {
    const contacts = await this.prisma.contact.count({
      where: { organizationId },
    });

    // Mock customer segments
    const segments = [
      {
        name: 'High Value',
        size: Math.floor(contacts * 0.2),
        value: 5000,
        characteristics: ['Frequent purchaser', 'High engagement', 'Long tenure'],
      },
      {
        name: 'Growth Potential',
        size: Math.floor(contacts * 0.3),
        value: 2000,
        characteristics: ['Recent signup', 'Increasing activity', 'Multiple inquiries'],
      },
      {
        name: 'At Risk',
        size: Math.floor(contacts * 0.15),
        value: 1000,
        characteristics: ['Declining engagement', 'Support issues', 'Price sensitive'],
      },
    ];

    return {
      segments,
      lifetimeValue: {
        average: 1500,
        median: 1000,
        top10Percent: 5000,
        bottom10Percent: 100,
      },
      churn: {
        rate: 5.2,
        riskCustomers: Math.floor(contacts * 0.1),
        predictedLoss: 50000,
        topReasons: ['Price', 'Service issues', 'Competitor offering', 'No longer needed'],
      },
      engagement: {
        highly: Math.floor(contacts * 0.25),
        moderately: Math.floor(contacts * 0.45),
        low: Math.floor(contacts * 0.2),
        inactive: Math.floor(contacts * 0.1),
      },
      preferredChannels: {
        sms: 45,
        voice: 30,
        email: 15,
        social: 10,
      },
    };
  }

  private getDateFilter(startDate?: Date, endDate?: Date) {
    const filter: any = {};
    if (startDate) filter.gte = startDate;
    if (endDate) filter.lte = endDate;
    return Object.keys(filter).length > 0 ? filter : undefined;
  }

  private getEmptyResponseMetrics(): ResponseTimeMetricsDto {
    return {
      averageResponseTime: 0,
      medianResponseTime: 0,
      minResponseTime: 0,
      maxResponseTime: 0,
      within5Minutes: 0,
      within1Hour: 0,
      totalMessages: 0,
      byHourOfDay: new Array(24).fill(0),
      byDayOfWeek: {
        monday: 0,
        tuesday: 0,
        wednesday: 0,
        thursday: 0,
        friday: 0,
        saturday: 0,
        sunday: 0,
      },
    };
  }

  private groupByDate(items: any[], type: 'call' | 'message') {
    const grouped = new Map<string, any>();
    
    items.forEach(item => {
      const date = item.createdAt.toISOString().split('T')[0];
      if (!grouped.has(date)) {
        grouped.set(date, {
          date,
          incoming: 0,
          outgoing: 0,
          missed: 0,
          sent: 0,
          received: 0,
        });
      }
      
      const day = grouped.get(date);
      if (type === 'call') {
        if (item.direction === 'INBOUND') {
          if (item.state === 'missed') {
            day.missed++;
          } else {
            day.incoming++;
          }
        } else {
          day.outgoing++;
        }
      } else {
        if (item.direction === 'INBOUND') {
          day.received++;
        } else {
          day.sent++;
        }
      }
    });

    return Array.from(grouped.values()).sort((a, b) => a.date.localeCompare(b.date));
  }

  private groupReviewsByDate(reviews: any[]) {
    const grouped = new Map<string, any>();
    
    reviews.forEach(review => {
      const date = review.createdAt.toISOString().split('T')[0];
      if (!grouped.has(date)) {
        grouped.set(date, {
          date,
          count: 0,
          totalStars: 0,
        });
      }
      
      const day = grouped.get(date);
      day.count++;
      day.totalStars += review.stars;
    });

    return Array.from(grouped.values()).map(day => ({
      date: day.date,
      count: day.count,
      averageRating: day.count > 0 ? day.totalStars / day.count : 0,
    })).sort((a, b) => a.date.localeCompare(b.date));
  }

  private getChannelDisplayName(type: string): string {
    const names: Record<string, string> = {
      sms: 'SMS',
      voice: 'Voice Calls',
      fb: 'Facebook',
      ig: 'Instagram',
    };
    return names[type] || type;
  }
}