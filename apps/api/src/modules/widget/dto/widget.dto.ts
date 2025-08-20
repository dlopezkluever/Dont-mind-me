import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsObject, IsHexColor, IsUrl, IsNumber } from 'class-validator';

export class WidgetConfigDto {
  @ApiProperty({ description: 'Widget ID' })
  id!: string;

  @ApiProperty({ description: 'Organization ID' })
  organizationId!: string;

  @ApiProperty({ description: 'Widget title', default: 'Chat with us!' })
  title!: string;

  @ApiProperty({ description: 'Welcome message' })
  welcomeMessage!: string;

  @ApiProperty({ description: 'Placeholder text for input', default: 'Type your message...' })
  placeholder!: string;

  @ApiProperty({ description: 'Primary color', example: '#4F46E5' })
  primaryColor!: string;

  @ApiProperty({ description: 'Widget position', enum: ['bottom-right', 'bottom-left'] })
  position!: 'bottom-right' | 'bottom-left';

  @ApiProperty({ description: 'Auto-open after seconds (0 to disable)', default: 0 })
  autoOpenDelay!: number

  @ApiProperty({ description: 'Show agent avatars', default: true })
  showAvatars!: boolean

  @ApiProperty({ description: 'Enable file uploads', default: false })
  enableFileUpload!: boolean

  @ApiProperty({ description: 'Business hours display', required: false })
  businessHours?: {
    timezone: string;
    schedule: {
      [key: string]: { open: string; close: string } | 'closed';
    };
  };

  @ApiProperty({ description: 'Offline message', default: 'We\'re currently offline. Leave us a message!' })
  offlineMessage!: string;

  @ApiProperty({ description: 'Enable AI assistant', default: true })
  enableAI!: boolean

  @ApiProperty({ description: 'Custom CSS', required: false })
  customCSS?: string;

  @ApiProperty({ description: 'Widget API key' })
  apiKey!: string;

  @ApiProperty({ description: 'Allowed domains for embedding', type: [String] })
  allowedDomains!: string[];

  @ApiProperty({ description: 'Created date' })
  createdAt!: Date

  @ApiProperty({ description: 'Updated date' })
  updatedAt!: Date
}

export class CreateWidgetConfigDto {
  @ApiProperty({ description: 'Widget title', default: 'Chat with us!', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ description: 'Welcome message', required: false })
  @IsOptional()
  @IsString()
  welcomeMessage?: string;

  @ApiProperty({ description: 'Primary color', example: '#4F46E5', required: false })
  @IsOptional()
  @IsHexColor()
  primaryColor?: string;

  @ApiProperty({ description: 'Widget position', enum: ['bottom-right', 'bottom-left'], required: false })
  @IsOptional()
  position?: 'bottom-right' | 'bottom-left';

  @ApiProperty({ description: 'Allowed domains for embedding', type: [String] })
  @IsString({ each: true })
  allowedDomains!: string[];

  @ApiProperty({ description: 'Enable AI assistant', default: true, required: false })
  @IsOptional()
  @IsBoolean()
  enableAI?: boolean
}

export class WidgetMessageDto {
  @ApiProperty({ description: 'Message text' })
  @IsString()
  message!: string;

  @ApiProperty({ description: 'Session ID' })
  @IsString()
  sessionId!: string;

  @ApiProperty({ description: 'Visitor information', required: false })
  @IsOptional()
  @IsObject()
  visitor?: {
    name?: string;
    email?: string;
    phone?: string;
    id?: string;
  };

  @ApiProperty({ description: 'Page URL where message was sent from' })
  @IsUrl()
  pageUrl!: string;

  @ApiProperty({ description: 'Referrer URL', required: false })
  @IsOptional()
  @IsUrl()
  referrer?: string;

  @ApiProperty({ description: 'File attachments', required: false })
  @IsOptional()
  attachments?: Array<{
    url: string;
    type: string;
    name: string;
  }>;
}

export class WidgetResponseDto {
  @ApiProperty({ description: 'Response message ID' })
  messageId!: string;

  @ApiProperty({ description: 'Response text' })
  message!: string;

  @ApiProperty({ description: 'Message timestamp' })
  timestamp!: Date

  @ApiProperty({ description: 'Sender information' })
  sender!: {
    type: 'agent' | 'ai' | 'system';
    name?: string;
    avatar?: string;
  };

  @ApiProperty({ description: 'Quick reply options', required: false })
  quickReplies?: string[];

  @ApiProperty({ description: 'Attachments', required: false })
  attachments?: Array<{
    url: string;
    type: string;
    name: string;
  }>;
}

export class WidgetInitDto {
  @ApiProperty({ description: 'Widget API key' })
  @IsString()
  apiKey!: string;

  @ApiProperty({ description: 'Domain where widget is embedded' })
  @IsUrl()
  domain!: string;

  @ApiProperty({ description: 'Session ID', required: false })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiProperty({ description: 'Visitor information', required: false })
  @IsOptional()
  visitor?: {
    id?: string;
    name?: string;
    email?: string;
  };
}

export class WidgetSessionDto {
  @ApiProperty({ description: 'Session ID' })
  sessionId!: string;

  @ApiProperty({ description: 'Widget configuration' })
  config!: Partial<WidgetConfigDto>;

  @ApiProperty({ description: 'Session status', enum: ['active', 'idle', 'closed'] })
  status!: 'active' | 'idle' | 'closed';

  @ApiProperty({ description: 'Unread message count' })
  unreadCount!: number

  @ApiProperty({ description: 'Recent messages', type: [WidgetResponseDto] })
  recentMessages!: WidgetResponseDto[];

  @ApiProperty({ description: 'Business online status' })
  isOnline!: boolean

  @ApiProperty({ description: 'Assigned agent', required: false })
  assignedAgent?: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export class WidgetEmbedCodeDto {
  @ApiProperty({ description: 'HTML script tag for embedding' })
  scriptTag!: string;

  @ApiProperty({ description: 'JavaScript initialization code' })
  initCode!: string;

  @ApiProperty({ description: 'Full HTML example' })
  fullExample!: string;

  @ApiProperty({ description: 'Widget URL' })
  widgetUrl!: string;
}

export class WidgetAnalyticsDto {
  @ApiProperty({ description: 'Total conversations' })
  totalConversations!: number

  @ApiProperty({ description: 'Active conversations' })
  activeConversations!: number

  @ApiProperty({ description: 'Average response time (seconds)' })
  avgResponseTime!: number

  @ApiProperty({ description: 'Average conversation duration (seconds)' })
  avgConversationDuration!: number

  @ApiProperty({ description: 'Messages per conversation' })
  avgMessagesPerConversation!: number

  @ApiProperty({ description: 'Visitor to lead conversion rate' })
  conversionRate!: number

  @ApiProperty({ description: 'Top pages where widget is used', type: [Object] })
  topPages!: Array<{
    url: string;
    conversations: number;
  }>;

  @ApiProperty({ description: 'Hourly activity', type: [Number] })
  hourlyActivity!: number[];
}