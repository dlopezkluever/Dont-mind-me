import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
} from '@nestjs/swagger';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { OrgAccessGuard } from '../../common/guards/org-access.guard';import { AiService } from './ai.service';
import {
  SuggestReplyDto,
  SuggestedReplyDto,
  AnalyzeSentimentDto,
  SentimentAnalysisDto,
  SummarizeCallDto,
  CallSummaryDto,
  AutoTagDto,
  TagSuggestionsDto,
  GenerateFAQDto,
  FAQItemDto,
} from './dto/ai.dto';

@ApiTags('AI')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('suggest-reply')
  @ApiOperation({ summary: 'Generate AI-powered reply suggestions' })
  @ApiOkResponse({ type: SuggestedReplyDto })
  async suggestReply(
    @Req() req: any,
    @Body() dto: SuggestReplyDto,
  ): Promise<SuggestedReplyDto> {
    const organizationId = req.organizationId;
    return this.aiService.suggestReply(
      organizationId,
      dto.message,
      dto.context,
      dto.tone,
      dto.contactInfo,
    );
  }

  @Post('analyze-sentiment')
  @ApiOperation({ summary: 'Analyze sentiment and emotions in text' })
  @ApiOkResponse({ type: SentimentAnalysisDto })
  async analyzeSentiment(
    @Req() req: any,
    @Body() dto: AnalyzeSentimentDto,
  ): Promise<SentimentAnalysisDto> {
    const organizationId = req.organizationId;
    return this.aiService.analyzeSentiment(
      organizationId,
      dto.text,
      dto.source,
    );
  }

  @Post('summarize-call')
  @ApiOperation({ summary: 'Generate AI summary of call transcript' })
  @ApiOkResponse({ type: CallSummaryDto })
  async summarizeCall(
    @Req() req: any,
    @Body() dto: SummarizeCallDto,
  ): Promise<CallSummaryDto> {
    const organizationId = req.organizationId;
    return this.aiService.summarizeCall(
      organizationId,
      dto.transcript,
      dto.duration,
      dto.includeActionItems,
    );
  }

  @Post('suggest-tags')
  @ApiOperation({ summary: 'Auto-generate tags and categories for content' })
  @ApiOkResponse({ type: TagSuggestionsDto })
  async suggestTags(
    @Req() req: any,
    @Body() dto: AutoTagDto,
  ): Promise<TagSuggestionsDto> {
    const organizationId = req.organizationId;
    return this.aiService.suggestTags(
      organizationId,
      dto.content,
      dto.contentType,
      dto.existingTags,
    );
  }

  @Post('generate-faqs')
  @ApiOperation({ summary: 'Generate FAQ suggestions from historical messages' })
  @ApiOkResponse({ type: [FAQItemDto] })
  async generateFAQs(
    @Req() req: any,
    @Body() dto: GenerateFAQDto,
  ): Promise<FAQItemDto[]> {
    const organizationId = req.organizationId;
    return this.aiService.generateFAQs(
      organizationId,
      dto.messages,
      dto.maxFAQs,
    );
  }
}