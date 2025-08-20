import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsArray, IsUrl } from 'class-validator';

export class SocialAccountDto {
  @ApiProperty({ description: 'Account ID' })
  id!: string;

  @ApiProperty({ description: 'Organization ID' })
  organizationId!: string;

  @ApiProperty({ description: 'Social platform', enum: ['facebook', 'instagram', 'twitter'] })
  platform!: 'facebook' | 'instagram' | 'twitter';

  @ApiProperty({ description: 'Account/Page ID on the platform' })
  platformAccountId!: string;

  @ApiProperty({ description: 'Account/Page name' })
  name!: string;

  @ApiProperty({ description: 'Profile picture URL', required: false })
  profilePicture?: string;

  @ApiProperty({ description: 'Connection status', enum: ['connected', 'disconnected', 'error'] })
  status!: 'connected' | 'disconnected' | 'error';

  @ApiProperty({ description: 'Permissions granted', type: [String] })
  permissions!: string[];

  @ApiProperty({ description: 'Connected date' })
  connectedAt!: Date

  @ApiProperty({ description: 'Last sync date', required: false })
  lastSyncAt?: Date
}

export class SocialConversationDto {
  @ApiProperty({ description: 'Conversation ID' })
  id!: string;

  @ApiProperty({ description: 'Platform conversation ID' })
  platformConversationId!: string;

  @ApiProperty({ description: 'Social platform', enum: ['facebook', 'instagram'] })
  platform!: 'facebook' | 'instagram';

  @ApiProperty({ description: 'Participant information' })
  participant!: {
    id: string;
    name: string;
    profilePicture?: string;
  };

  @ApiProperty({ description: 'Last message preview' })
  lastMessage!: {
    text: string;
    timestamp: Date;
    isFromBusiness: boolean;
  };

  @ApiProperty({ description: 'Unread count' })
  unreadCount!: number

  @ApiProperty({ description: 'Conversation status', enum: ['active', 'archived'] })
  status!: 'active' | 'archived';

  @ApiProperty({ description: 'Created date' })
  createdAt!: Date

  @ApiProperty({ description: 'Updated date' })
  updatedAt!: Date
}

export class SocialMessageDto {
  @ApiProperty({ description: 'Message ID' })
  id!: string;

  @ApiProperty({ description: 'Platform message ID' })
  platformMessageId!: string;

  @ApiProperty({ description: 'Conversation ID' })
  conversationId!: string;

  @ApiProperty({ description: 'Message text' })
  text!: string;

  @ApiProperty({ description: 'Sender information' })
  sender!: {
    id: string;
    name: string;
    isBusinessAccount: boolean;
  };

  @ApiProperty({ description: 'Attachments', required: false })
  attachments?: Array<{
    type: 'image' | 'video' | 'file';
    url: string;
    name?: string;
  }>;

  @ApiProperty({ description: 'Message timestamp' })
  timestamp!: Date;

  @ApiProperty({ description: 'Read status' })
  isRead!: boolean

  @ApiProperty({ description: 'Delivery status', enum: ['sent', 'delivered', 'read', 'failed'] })
  status!: 'sent' | 'delivered' | 'read' | 'failed';
}

export class SendSocialMessageDto {
  @ApiProperty({ description: 'Conversation ID to send message to' })
  @IsString()
  conversationId!: string;

  @ApiProperty({ description: 'Message text' })
  @IsString()
  text!: string;

  @ApiProperty({ description: 'Attachments to include', required: false })
  @IsOptional()
  @IsArray()
  attachments?: Array<{
    type: 'image' | 'video' | 'file';
    url: string;
  }>;
}

export class ConnectSocialAccountDto {
  @ApiProperty({ description: 'Social platform to connect', enum: ['facebook', 'instagram'] })
  @IsEnum(['facebook', 'instagram'])
  platform!: 'facebook' | 'instagram';

  @ApiProperty({ description: 'OAuth access token from platform' })
  @IsString()
  accessToken!: string;

  @ApiProperty({ description: 'Page/Account ID to connect', required: false })
  @IsOptional()
  @IsString()
  pageId?: string;

  @ApiProperty({ description: 'Redirect URL for OAuth flow', required: false })
  @IsOptional()
  @IsUrl()
  redirectUrl?: string;
}

export class SocialOAuthUrlDto {
  @ApiProperty({ description: 'OAuth authorization URL' })
  authUrl!: string;

  @ApiProperty({ description: 'State parameter for security' })
  state!: string;

  @ApiProperty({ description: 'Platform' })
  platform!: string;
}

export class SocialWebhookDto {
  @ApiProperty({ description: 'Webhook verification token' })
  @IsString()
  'hub.verify_token'?: string;

  @ApiProperty({ description: 'Webhook challenge for verification' })
  @IsString()
  'hub.challenge'?: string;

  @ApiProperty({ description: 'Webhook mode' })
  @IsString()
  'hub.mode'?: string;

  @ApiProperty({ description: 'Webhook entries' })
  entry?: any[];

  @ApiProperty({ description: 'Object type' })
  object?: string;
}

export class SocialInsightsDto {
  @ApiProperty({ description: 'Total conversations' })
  totalConversations!: number

  @ApiProperty({ description: 'Active conversations' })
  activeConversations!: number

  @ApiProperty({ description: 'Messages sent' })
  messagesSent!: number

  @ApiProperty({ description: 'Messages received' })
  messagesReceived!: number

  @ApiProperty({ description: 'Average response time (minutes)' })
  avgResponseTime!: number

  @ApiProperty({ description: 'Platform breakdown' })
  platformBreakdown!: {
    facebook: number;
    instagram: number;
  };

  @ApiProperty({ description: 'Daily message volume', type: [Object] })
  dailyVolume!: Array<{
    date: string;
    sent: number;
    received: number;
  }>;

  @ApiProperty({ description: 'Top conversation topics', type: [String] })
  topTopics!: string[];
}