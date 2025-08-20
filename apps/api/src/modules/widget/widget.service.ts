import { Injectable, Logger, BadRequestException, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/providers/prisma.service';
import { AiService } from '../ai/ai.service';
import { randomBytes } from 'crypto';
import {
  WidgetConfigDto,
  WidgetSessionDto,
  WidgetResponseDto,
  WidgetEmbedCodeDto,
  WidgetAnalyticsDto,
} from './dto/widget.dto';

@Injectable()
export class WidgetService {
  private readonly logger = new Logger(WidgetService.name);
  private sessions: Map<string, any> = new Map(); // In production, use Redis
  private widgetConfigs: Map<string, any> = new Map(); // In production, use database table

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
  ) {}

  async createWidgetConfig(
    organizationId: string,
    title?: string,
    welcomeMessage?: string,
    primaryColor?: string,
    position?: string,
    allowedDomains?: string[],
    enableAI: boolean = true,
  ): Promise<any> {
    // Generate unique API key for widget
    const apiKey = `wk_${randomBytes(24).toString('hex')}`;

    // Store widget config in memory for now (metadata field not available in schema)
    const widgetConfig = {
      id: `widget_${organizationId}`,
      organizationId,
      apiKey,
      title: title || 'Chat with us!',
      welcomeMessage: welcomeMessage || 'Hi! How can we help you today?',
      placeholder: 'Type your message...',
      primaryColor: primaryColor || '#4F46E5',
      position: (position || 'bottom-right') as 'bottom-right' | 'bottom-left',
      autoOpenDelay: 0,
      showAvatars: true,
      enableFileUpload: false,
      offlineMessage: "We're currently offline. Leave us a message!",
      enableAI,
      allowedDomains: allowedDomains || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    // Store in memory (production would use proper database table)
    this.widgetConfigs.set(organizationId, widgetConfig);
    return {
      ...widgetConfig,
      organizationId,
    };
  }

  async getWidgetConfig(organizationId: string): Promise<any> {
    const org = await this.prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    const widgetConfig = this.widgetConfigs.get(organizationId);
    if (!widgetConfig) {
      // Create default config if none exists
      return this.createWidgetConfig(organizationId);
    }

    return {
      ...widgetConfig,
      organizationId,
    };
  }

  async updateWidgetConfig(
    organizationId: string,
    updates: Partial<WidgetConfigDto>,
  ): Promise<any> {
    const currentConfig = await this.getWidgetConfig(organizationId);
    
    const updatedConfig = {
      ...currentConfig,
      ...updates,
      updatedAt: new Date(),
    };

    // Update stored in memory
    this.widgetConfigs.set(organizationId, updatedConfig);

    return updatedConfig;
  }

  async initializeWidget(
    apiKey: string,
    domain: string,
    sessionId?: string,
    visitor?: any,
  ): Promise<any> {
    // Find organization by API key
    const org = await this.prisma.$queryRaw<any[]>`
      SELECT * FROM "Organization" 
      WHERE id = ${apiKey} -- TODO: Fix API key lookup
      LIMIT 1
    `;

    if (!org || org.length === 0) {
      throw new UnauthorizedException('Invalid widget API key');
    }

    const organization = org[0];
    const widgetConfig = this.widgetConfigs.get(organization.id);

    // Verify domain is allowed
    const allowedDomains = widgetConfig?.allowedDomains || [];
    const domainUrl = new URL(domain);
    const domainHost = domainUrl.hostname;

    if (allowedDomains.length > 0 && !allowedDomains.some((allowed: string) => {
      return allowed === '*' || domainHost === allowed || domainHost.endsWith(`.${allowed}`);
    })) {
      throw new UnauthorizedException('Domain not allowed for this widget');
    }

    // Create or retrieve session
    const sid = sessionId || `ws_${randomBytes(16).toString('hex')}`;
    
    if (!this.sessions.has(sid)) {
      this.sessions.set(sid, {
        sessionId: sid,
        organizationId: organization.id,
        visitor: visitor || {},
        messages: [],
        status: 'active',
        createdAt: new Date(),
        lastActivity: new Date(),
      });
    }

    const session = this.sessions.get(sid);
    session.lastActivity = new Date();

    // Get recent messages
    const recentMessages: WidgetResponseDto[] = session.messages.slice(-10);

    // Check business hours
    const isOnline = this.checkBusinessHours(widgetConfig?.businessHours);

    return {
      sessionId: sid,
      config: {
        title: widgetConfig.title,
        welcomeMessage: widgetConfig.welcomeMessage,
        placeholder: widgetConfig.placeholder,
        primaryColor: widgetConfig.primaryColor,
        position: widgetConfig.position,
        showAvatars: widgetConfig.showAvatars,
        enableFileUpload: widgetConfig.enableFileUpload,
        offlineMessage: widgetConfig.offlineMessage,
        enableAI: widgetConfig.enableAI,
      },
      status: session.status,
      unreadCount: 0,
      recentMessages,
      isOnline,
    };
  }

  async handleMessage(
    sessionId: string,
    message: string,
    visitor?: any,
    pageUrl?: string,
  ): Promise<any> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new BadRequestException('Invalid session');
    }

    const organizationId = session.organizationId;
    session.lastActivity = new Date();

    // Store visitor message
    const visitorMessage: WidgetResponseDto = {
      messageId: `msg_${Date.now()}`,
      message,
      timestamp: new Date(),
      sender: {
        type: 'agent',
        name: visitor?.name || 'Visitor',
      },
    };
    session.messages.push(visitorMessage);

    // Create or update contact
    let contact;
    if (visitor?.email || visitor?.phone) {
      contact = await this.prisma.contact.upsert({
        where: visitor.email ? {
          organizationId_email: { organizationId, email: visitor.email }
        } : {
          organizationId_phone: { organizationId, phone: visitor.phone }
        },
        create: {
          organizationId,
          name: visitor.name,
          email: visitor.email,
          phone: visitor.phone,
        },
        update: {
          name: visitor.name || undefined,
        },
      });
    } else {
      // Create anonymous contact
      contact = await this.prisma.contact.create({
        data: {
          organizationId,
          name: visitor?.name || 'Widget Visitor',
        },
      });
    }

    // Store message in database
    await this.prisma.message.create({
      data: {
        organizationId,
        contactId: contact.id,
        source: 'widget',
        direction: 'INBOUND',
        text: message,
      },
    });

    // Get widget config to check if AI is enabled
    const org = await this.prisma.organization.findUnique({
      where: { id: organizationId },
    });
    const widgetConfig = this.widgetConfigs.get(organizationId);

    // Generate response (AI or auto-response)
    let responseText = '';
    let responseType: 'ai' | 'agent' | 'system' = 'system';
    let quickReplies: string[] = [];

    if (widgetConfig?.enableAI) {
      // Use AI to generate response
      const aiResponse = await this.aiService.suggestReply(
        organizationId,
        message,
        session.messages.slice(-5).map((m: any) => m.message).join('\n'),
        'friendly',
        { name: visitor?.name },
      );
      responseText = aiResponse.suggestion;
      responseType = 'ai';
      quickReplies = aiResponse.alternatives.slice(0, 3);
    } else {
      // Default auto-response
      responseText = "Thanks for your message! We'll get back to you shortly.";
      responseType = 'system';
    }

    // Create response message
    const response: WidgetResponseDto = {
      messageId: `msg_${Date.now()}_resp`,
      message: responseText,
      timestamp: new Date(),
      sender: {
        type: responseType,
        name: responseType === 'ai' ? 'AI Assistant' : 'System',
      },
      quickReplies: quickReplies.length > 0 ? quickReplies : undefined,
    };

    session.messages.push(response);

    // Store AI response in database
    await this.prisma.message.create({
      data: {
        organizationId,
        contactId: contact.id,
        source: 'widget',
        direction: 'OUTBOUND',
        text: responseText,
      },
    });

    return response;
  }

  async getEmbedCode(organizationId: string): Promise<any> {
    const config = await this.getWidgetConfig(organizationId);
    const baseUrl = process.env.WIDGET_BASE_URL || 'https://widget.convofi.com';
    
    const scriptTag = `<script src="${baseUrl}/widget.js" async></script>`;
    
    const initCode = `
<script>
  window.ConvofiWidget = window.ConvofiWidget || [];
  window.ConvofiWidget.push(['init', {
    apiKey: '${config.apiKey}',
    // Optional: Pass visitor information
    visitor: {
      // id: 'user_123',
      // name: 'John Doe',
      // email: 'john@example.com'
    }
  }]);
</script>`;

    const fullExample = `
<!-- Convofi Widget -->
${scriptTag}
${initCode}
<!-- End Convofi Widget -->`;

    return {
      scriptTag,
      initCode,
      fullExample,
      widgetUrl: `${baseUrl}/widget.js`,
    };
  }

  async getAnalytics(organizationId: string): Promise<any> {
    const now = new Date();
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get widget messages
    const messages = await this.prisma.message.findMany({
      where: {
        organizationId,
        source: 'widget',
        createdAt: { gte: last30Days },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Group messages by session
    const sessions = new Map<string, any[]>();
    messages.forEach(msg => {
      const sessionId = 'unknown'; // TODO: Store sessionId properly
      if (!sessions.has(sessionId)) {
        sessions.set(sessionId, []);
      }
      sessions.get(sessionId)?.push(msg);
    });

    // Calculate metrics
    const totalConversations = sessions.size;
    const activeConversations = Array.from(sessions.values()).filter(msgs => {
      const lastMsg = msgs[msgs.length - 1];
      return (now.getTime() - lastMsg.createdAt.getTime()) < 3600000; // Active in last hour
    }).length;

    // Response times
    let totalResponseTime = 0;
    let responseCount = 0;
    sessions.forEach(msgs => {
      for (let i = 1; i < msgs.length; i++) {
        if (msgs[i].direction === 'OUTBOUND' && msgs[i-1].direction === 'INBOUND') {
          const responseTime = msgs[i].createdAt.getTime() - msgs[i-1].createdAt.getTime();
          totalResponseTime += responseTime;
          responseCount++;
        }
      }
    });

    const avgResponseTime = responseCount > 0 ? Math.round(totalResponseTime / responseCount / 1000) : 0;

    // Messages per conversation
    const avgMessagesPerConversation = totalConversations > 0 
      ? Math.round(messages.length / totalConversations) 
      : 0;

    // Top pages
    const pageMap = new Map<string, number>();
    messages.forEach(msg => {
      const pageUrl = undefined; // TODO: Store pageUrl properly
      if (pageUrl) {
        pageMap.set(pageUrl, (pageMap.get(pageUrl) || 0) + 1);
      }
    });
    const topPages = Array.from(pageMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([url, count]) => ({ url, conversations: count }));

    // Hourly activity
    const hourlyActivity = new Array(24).fill(0);
    messages.forEach(msg => {
      const hour = msg.createdAt.getHours();
      hourlyActivity[hour]++;
    });

    // Conversion rate (messages that included contact info)
    const conversionsWithContact = Array.from(sessions.values()).filter(msgs => {
      return msgs.some(msg => {
        // TODO: Store visitor info properly
        return false;
      });
    }).length;
    const conversionRate = totalConversations > 0 
      ? Math.round((conversionsWithContact / totalConversations) * 100) 
      : 0;

    return {
      totalConversations,
      activeConversations,
      avgResponseTime,
      avgConversationDuration: 0, // Would need session end times
      avgMessagesPerConversation,
      conversionRate,
      topPages,
      hourlyActivity,
    } as unknown as WidgetAnalyticsDto;
  }

  private checkBusinessHours(businessHours?: any): boolean {
    if (!businessHours) return true; // Always online if no hours set

    const now = new Date();
    const timezone = businessHours.timezone || 'UTC';
    // Simplified - in production, use proper timezone library
    const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'long', timeZone: timezone }).toLowerCase();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, timeZone: timezone }).slice(0, 5);

    const todaySchedule = businessHours.schedule?.[dayOfWeek];
    if (!todaySchedule || todaySchedule === 'closed') return false;

    const { open, close } = todaySchedule;
    return currentTime >= open && currentTime <= close;
  }
}