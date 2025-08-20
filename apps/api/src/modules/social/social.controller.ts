import {
  Controller,
  Get,
  Post,
  Delete,
  Put,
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
import { OrgAccessGuard } from '../../common/guards/org-access.guard';import { SocialService } from './social.service';
import {
  SocialAccountDto,
  SocialConversationDto,
  SocialMessageDto,
  SendSocialMessageDto,
  ConnectSocialAccountDto,
  SocialOAuthUrlDto,
  SocialWebhookDto,
  SocialInsightsDto,
} from './dto/social.dto';

@ApiTags('Social')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('social')
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  @Get('accounts')
  @ApiOperation({ summary: 'List connected social accounts' })
  @ApiOkResponse({ type: [SocialAccountDto] })
  async getAccounts(@Req() req: any): Promise<SocialAccountDto[]> {
    const organizationId = req.organizationId;
    return this.socialService.getConnectedAccounts(organizationId);
  }

  @Post('connect')
  @ApiOperation({ summary: 'Connect a social media account' })
  @ApiOkResponse({ type: SocialAccountDto })
  async connectAccount(
    @Req() req: any,
    @Body() dto: ConnectSocialAccountDto,
  ): Promise<SocialAccountDto> {
    const organizationId = req.organizationId;
    return this.socialService.connectAccount(
      organizationId,
      dto.platform,
      dto.accessToken,
      dto.pageId,
    );
  }

  @Delete('disconnect/:platform')
  @ApiOperation({ summary: 'Disconnect a social media account' })
  @ApiParam({ name: 'platform', enum: ['facebook', 'instagram'] })
  async disconnectAccount(
    @Req() req: any,
    @Param('platform') platform: string,
  ) {
    const organizationId = req.organizationId;
    return this.socialService.disconnectAccount(organizationId, platform);
  }

  @Get('oauth-url')
  @ApiOperation({ summary: 'Get OAuth URL for social platform' })
  @ApiQuery({ name: 'platform', enum: ['facebook', 'instagram'] })
  @ApiQuery({ name: 'redirectUrl', required: true })
  @ApiOkResponse({ type: SocialOAuthUrlDto })
  async getOAuthUrl(
    @Req() req: any,
    @Query('platform') platform: 'facebook' | 'instagram',
    @Query('redirectUrl') redirectUrl: string,
  ): Promise<SocialOAuthUrlDto> {
    const organizationId = req.organizationId;
    return this.socialService.getOAuthUrl(organizationId, platform, redirectUrl);
  }

  @Get('conversations')
  @ApiOperation({ summary: 'List social media conversations' })
  @ApiQuery({ name: 'platform', required: false, enum: ['facebook', 'instagram'] })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'archived'] })
  @ApiOkResponse({ type: [SocialConversationDto] })
  async getConversations(
    @Req() req: any,
    @Query('platform') platform?: string,
    @Query('status') status?: 'active' | 'archived',
  ): Promise<SocialConversationDto[]> {
    const organizationId = req.organizationId;
    return this.socialService.getConversations(organizationId, platform, status);
  }

  @Get('conversations/:conversationId/messages')
  @ApiOperation({ summary: 'Get messages in a conversation' })
  @ApiParam({ name: 'conversationId', description: 'Conversation ID' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOkResponse({ type: [SocialMessageDto] })
  async getMessages(
    @Req() req: any,
    @Param('conversationId') conversationId: string,
    @Query('limit') limit?: number,
  ): Promise<SocialMessageDto[]> {
    const organizationId = req.organizationId;
    return this.socialService.getMessages(organizationId, conversationId, limit);
  }

  @Post('reply')
  @ApiOperation({ summary: 'Send a reply to a social conversation' })
  @ApiOkResponse({ type: SocialMessageDto })
  async sendReply(
    @Req() req: any,
    @Body() dto: SendSocialMessageDto,
  ): Promise<SocialMessageDto> {
    const organizationId = req.organizationId;
    return this.socialService.sendMessage(
      organizationId,
      dto.conversationId,
      dto.text,
      dto.attachments,
    );
  }

  @Put('conversations/:conversationId/read')
  @ApiOperation({ summary: 'Mark conversation messages as read' })
  @ApiParam({ name: 'conversationId', description: 'Conversation ID' })
  async markAsRead(
    @Req() req: any,
    @Param('conversationId') conversationId: string,
  ) {
    const organizationId = req.organizationId;
    return this.socialService.markMessagesAsRead(organizationId, conversationId);
  }

  @Get('insights')
  @ApiOperation({ summary: 'Get social media insights and analytics' })
  @ApiOkResponse({ type: SocialInsightsDto })
  async getInsights(@Req() req: any): Promise<SocialInsightsDto> {
    const organizationId = req.organizationId;
    return this.socialService.getInsights(organizationId);
  }
}

// Separate webhook controller without auth
@Controller('webhooks/social')
export class SocialWebhookController {
  constructor(private readonly socialService: SocialService) {}

  @Get('facebook')
  @ApiOperation({ summary: 'Facebook webhook verification' })
  async verifyFacebookWebhook(@Query() query: any) {
    // Facebook webhook verification
    if (query['hub.mode'] === 'subscribe' && 
        query['hub.verify_token'] === process.env.FACEBOOK_VERIFY_TOKEN) {
      return query['hub.challenge'];
    }
    return 'Invalid verification token';
  }

  @Post('facebook')
  @ApiOperation({ summary: 'Receive Facebook webhook events' })
  async receiveFacebookWebhook(@Body() body: SocialWebhookDto) {
    // Process Facebook webhook events
    // Queue for processing in worker
    console.log('Facebook webhook received:', body);
    return { received: true };
  }

  @Get('instagram')
  @ApiOperation({ summary: 'Instagram webhook verification' })
  async verifyInstagramWebhook(@Query() query: any) {
    // Instagram webhook verification (same as Facebook)
    if (query['hub.mode'] === 'subscribe' && 
        query['hub.verify_token'] === process.env.INSTAGRAM_VERIFY_TOKEN) {
      return query['hub.challenge'];
    }
    return 'Invalid verification token';
  }

  @Post('instagram')
  @ApiOperation({ summary: 'Receive Instagram webhook events' })
  async receiveInstagramWebhook(@Body() body: SocialWebhookDto) {
    // Process Instagram webhook events
    console.log('Instagram webhook received:', body);
    return { received: true };
  }
}