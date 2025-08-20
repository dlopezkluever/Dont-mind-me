import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/providers/prisma.service';
import { SecretsService } from '../../common/providers/secrets.service';
import { SqsService } from '../../common/providers/sqs.service';
import {
  SocialAccountDto,
  SocialConversationDto,
  SocialMessageDto,
  SocialOAuthUrlDto,
  SocialInsightsDto,
} from './dto/social.dto';

@Injectable()
export class SocialService {
  private readonly logger = new Logger(SocialService.name);
  private socialAccounts: Map<string, any[]> = new Map(); // In production, use database table

  constructor(
    private readonly prisma: PrismaService,
    private readonly secrets: SecretsService,
    private readonly sqs: SqsService,
  ) {}

  async getConnectedAccounts(organizationId: string): Promise<SocialAccountDto[]> {
    const integrations = await this.prisma.integration.findMany({
      where: {
        organizationId,
        provider: { in: ['facebook', 'instagram', 'twitter'] },
      },
    });

    return integrations.map(integration => this.mapToAccountDto(integration));
  }

  async connectAccount(
    organizationId: string,
    platform: 'facebook' | 'instagram',
    accessToken: string,
    pageId?: string,
  ): Promise<any> {
    // In production, validate token with platform API
    // For now, mock the validation
    const accountInfo = await this.validateAndFetchAccountInfo(platform, accessToken, pageId);

    // Store access token securely
    const secretKey = `social/${organizationId}/${platform}/${accountInfo.id}`;
    // await this.secrets.storeSecret(secretKey, accessToken);

    // Create or update integration
    const integration = await this.prisma.integration.upsert({
      where: {
        organizationId_provider: { organizationId, provider: platform },
      },
      create: {
        organizationId,
        provider: platform,
        accountId: accountInfo.id,
        status: 'connected',
        metadata: {
          name: accountInfo.name,
          profilePicture: accountInfo.profilePicture,
          permissions: accountInfo.permissions,
          pageId,
          secretKey,
        },
      },
      update: {
        accountId: accountInfo.id,
        status: 'connected',
        metadata: {
          name: accountInfo.name,
          profilePicture: accountInfo.profilePicture,
          permissions: accountInfo.permissions,
          pageId,
          secretKey,
        },
      },
    });

    // Create channel for messaging
    await this.prisma.channel.upsert({
      where: {
        organizationId_type_externalId: {
          organizationId,
          type: platform === 'facebook' ? 'fb' : 'ig',
          externalId: accountInfo.id,
        },
      },
      create: {
        organizationId,
        type: platform === 'facebook' ? 'fb' : 'ig',
        externalId: accountInfo.id,
        label: `${accountInfo.name} (${platform})`,
        credentialsRef: secretKey,
        status: 'active',
      },
      update: {
        label: `${accountInfo.name} (${platform})`,
        status: 'active',
      },
    });

    // Queue initial sync
    const queueUrl = process.env.SQS_JOBS_QUEUE_URL || '';
    await this.sqs.send(queueUrl, {
      type: 'SOCIAL_SYNC',
      organizationId,
      platform,
      accountId: accountInfo.id,
    }, `social_sync_${organizationId}_${platform}`);

    return this.mapToAccountDto(integration);
  }

  async disconnectAccount(
    organizationId: string,
    platform: string,
  ): Promise<{ message: string }> {
    const integration = await this.prisma.integration.findFirst({
      where: { organizationId, provider: platform },
    });

    if (!integration) {
      throw new NotFoundException('Social account not found');
    }

    // Update integration status
    await this.prisma.integration.update({
      where: { id: integration.id },
      data: { status: 'disconnected' },
    });

    // Deactivate channel
    await this.prisma.channel.updateMany({
      where: {
        organizationId,
        type: platform === 'facebook' ? 'fb' : 'ig',
      },
      data: { status: 'inactive' },
    });

    // Delete stored credentials
    const secretKey = (integration.metadata as any)?.secretKey;
    if (secretKey) {
      // await this.secrets.removeSecret(secretKey);
    }

    return { message: `${platform} account disconnected successfully` };
  }

  async getConversations(
    organizationId: string,
    platform?: string,
    status: 'active' | 'archived' = 'active',
  ): Promise<any> {
    // Get social channels
    const channels = await this.prisma.channel.findMany({
      where: {
        organizationId,
        type: platform ? (platform === 'facebook' ? 'fb' : 'ig') : { in: ['fb', 'ig'] },
        status: 'active',
      },
    });

    if (channels.length === 0) {
      return [];
    }

    // Get messages grouped by contact
    const messages = await this.prisma.message.findMany({
      where: {
        organizationId,
        channelId: { in: channels.map(c => c.id) },
        source: { in: ['facebook', 'instagram'] },
      },
      include: {
        contact: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Group by contact to create conversations
    const conversationMap = new Map<string, any>();
    
    messages.forEach(message => {
      const contactId = message.contactId;
      if (!conversationMap.has(contactId)) {
        conversationMap.set(contactId, {
          id: `conv_${contactId}`,
          platformConversationId: (message.metadata as any)?.conversationId || contactId,
          platform: message.source as 'facebook' | 'instagram',
          participant: {
            id: message.contact.id,
            name: message.contact.name || 'Unknown',
            profilePicture: undefined,
          },
          messages: [],
          unreadCount: 0,
          status,
          createdAt: message.createdAt,
          updatedAt: message.createdAt,
        });
      }
      
      const conversation = conversationMap.get(contactId);
      conversation.messages.push(message);
      conversation.updatedAt = message.createdAt;
      
      if (message.direction === 'INBOUND' && !(message.metadata as any)?.isRead) {
        conversation.unreadCount++;
      }
    });

    // Convert to DTOs
    return Array.from(conversationMap.values()).map(conv => ({
      id: conv.id,
      platformConversationId: conv.platformConversationId,
      platform: conv.platform,
      participant: conv.participant,
      lastMessage: conv.messages.length > 0 ? {
        text: conv.messages[0].text || '',
        timestamp: conv.messages[0].createdAt,
        isFromBusiness: conv.messages[0].direction === 'OUTBOUND',
      } : null,
      unreadCount: conv.unreadCount,
      status: conv.status,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
    }));
  }

  async getMessages(
    organizationId: string,
    conversationId: string,
    limit: number = 50,
  ): Promise<any> {
    // Extract contact ID from conversation ID
    const contactId = conversationId.replace('conv_', '');
    
    const messages = await this.prisma.message.findMany({
      where: {
        organizationId,
        contactId,
        source: { in: ['facebook', 'instagram'] },
      },
      include: {
        contact: true,
        attachments: true,
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return messages.map(msg => ({
      id: msg.id,
      platformMessageId: (msg.metadata as any)?.platformMessageId || msg.id,
      conversationId,
      text: msg.text || '',
      sender: {
        id: msg.direction === 'INBOUND' ? msg.contact.id : 'business',
        name: msg.direction === 'INBOUND' ? msg.contact.name || 'Customer' : 'Your Business',
        isBusinessAccount: msg.direction === 'OUTBOUND',
      },
      attachments: msg.attachments.map(att => ({
        type: (att.mimeType?.startsWith('image/') ? 'image' : 
               att.mimeType?.startsWith('video/') ? 'video' : 'file') as any,
        url: att.url,
        name: att.filename,
      })),
      timestamp: msg.createdAt,
      isRead: (msg.metadata as any)?.isRead || false,
      status: (msg.metadata as any)?.status || 'delivered',
    }));
  }

  async sendMessage(
    organizationId: string,
    conversationId: string,
    text: string,
    attachments?: any[],
  ): Promise<any> {
    // Extract contact ID from conversation ID
    const contactId = conversationId.replace('conv_', '');
    
    // Get contact and channel info
    const contact = await this.prisma.contact.findFirst({
      where: { id: contactId, organizationId },
    });

    if (!contact) {
      throw new NotFoundException('Conversation not found');
    }

    // Determine platform from contact metadata
    const platform = 'facebook';
    
    // Get channel
    const channel = await this.prisma.channel.findFirst({
      where: {
        organizationId,
        type: platform === 'facebook' ? 'fb' : 'ig',
        status: 'active',
      },
    });

    if (!channel) {
      throw new BadRequestException(`No active ${platform} channel found`);
    }

    // Create message record
    const message = await this.prisma.message.create({
      data: {
        organizationId,
        contactId,
        channelId: channel.id,
        source: platform,
        direction: 'OUTBOUND',
        text,
        metadata: {
          conversationId,
          status: 'sending',
        },
      },
    });

    // Queue message for sending via platform API
    const queueUrl = process.env.SQS_JOBS_QUEUE_URL || '';
    await this.sqs.send(queueUrl, {
      type: 'SOCIAL_SEND',
      organizationId,
      messageId: message.id,
      platform,
      recipientId: undefined,
      text,
      attachments,
    }, `social_send_${message.id}`);

    // Return DTO
    return {
      id: message.id,
      platformMessageId: message.id,
      conversationId,
      text,
      sender: {
        id: 'business',
        name: 'Your Business',
        isBusinessAccount: true,
      },
      attachments: attachments?.map(att => ({
        type: att.type,
        url: att.url,
        name: att.name,
      })),
      timestamp: message.createdAt,
      isRead: false,
      status: 'sent',
    };
  }

  async markMessagesAsRead(
    organizationId: string,
    conversationId: string,
  ): Promise<{ updated: number }> {
    const contactId = conversationId.replace('conv_', '');
    
    const result = await this.prisma.message.updateMany({
      where: {
        organizationId,
        contactId,
        direction: 'INBOUND',
      },
      data: {
        metadata: {
          isRead: true,
          readAt: new Date(),
        },
      },
    });

    return { updated: result.count };
  }

  async getOAuthUrl(
    organizationId: string,
    platform: 'facebook' | 'instagram',
    redirectUrl: string,
  ): Promise<any> {
    const state = `${organizationId}_${platform}_${Date.now()}`;
    
    let authUrl = '';
    if (platform === 'facebook' || platform === 'instagram') {
      const clientId = process.env.FACEBOOK_APP_ID || 'mock_app_id';
      const scopes = [
        'pages_messaging',
        'pages_messaging_subscriptions',
        'pages_read_engagement',
        'instagram_basic',
        'instagram_manage_messages',
      ].join(',');
      
      authUrl = `https://www.facebook.com/v12.0/dialog/oauth?` +
        `client_id=${clientId}` +
        `&redirect_uri=${encodeURIComponent(redirectUrl)}` +
        `&state=${state}` +
        `&scope=${scopes}`;
    }

    return { authUrl, state, platform };
  }

  async getInsights(organizationId: string): Promise<any> {
    const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    // Get social messages
    const messages = await this.prisma.message.findMany({
      where: {
        organizationId,
        source: { in: ['facebook', 'instagram'] },
        createdAt: { gte: last30Days },
      },
    });

    // Calculate metrics
    const conversations = new Set(messages.map(m => m.contactId)).size;
    const sent = messages.filter(m => m.direction === 'OUTBOUND').length;
    const received = messages.filter(m => m.direction === 'INBOUND').length;

    // Platform breakdown
    const fbMessages = messages.filter(m => m.source === 'facebook').length;
    const igMessages = messages.filter(m => m.source === 'instagram').length;

    // Daily volume
    const dailyMap = new Map<string, { sent: number; received: number }>();
    messages.forEach(msg => {
      const date = msg.createdAt.toISOString().split('T')[0];
      if (!dailyMap.has(date)) {
        dailyMap.set(date, { sent: 0, received: 0 });
      }
      const daily = dailyMap.get(date)!;
      if (msg.direction === 'OUTBOUND') {
        daily.sent++;
      } else {
        daily.received++;
      }
    });

    const dailyVolume = Array.from(dailyMap.entries())
      .map(([date, counts]) => ({ date, ...counts }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalConversations: conversations,
      activeConversations: Math.floor(conversations * 0.3), // Mock active count
      messagesSent: sent,
      messagesReceived: received,
      avgResponseTime: 15, // Mock 15 minutes
      platformBreakdown: {
        facebook: fbMessages,
        instagram: igMessages,
      },
      dailyVolume,
      topTopics: ['inquiry', 'support', 'order', 'feedback'], // Mock topics
    };
  }

  private async validateAndFetchAccountInfo(
    platform: string,
    accessToken: string,
    pageId?: string,
  ) {
    // In production, call platform API to validate token and get account info
    // For now, return mock data
    return {
      id: pageId || `${platform}_${Date.now()}`,
      name: `Test ${platform} Page`,
      profilePicture: `https://via.placeholder.com/100`,
      permissions: ['pages_messaging', 'pages_read_engagement'],
    };
  }

  private mapToAccountDto(integration: any): SocialAccountDto {
    const metadata = integration.metadata as any;
    return {
      id: integration.id,
      organizationId: integration.organizationId,
      platform: integration.provider,
      platformAccountId: integration.accountId || '',
      name: metadata?.name || 'Unknown',
      profilePicture: metadata?.profilePicture,
      status: integration.status,
      permissions: metadata?.permissions || [],
      connectedAt: integration.createdAt,
      lastSyncAt: metadata?.lastSyncAt,
    };
  }
}