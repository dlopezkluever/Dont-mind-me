import {
  Controller,
  Get,
  Post,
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
import { OrgAccessGuard } from '../../common/guards/org-access.guard';
import { ReviewsService } from './reviews.service';
import { 
  ReviewDto, 
  CreateReviewReplyDto, 
  ReviewStatsDto, 
  ReviewRequestDto,
  CompetitorBenchmarkDto,
} from './dto/review.dto';

@ApiTags('Reviews')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  @ApiOperation({ summary: 'List reviews for organization' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of items to return' })
  @ApiQuery({ name: 'cursor', required: false, type: String, description: 'Pagination cursor' })
  @ApiQuery({ name: 'source', required: false, enum: ['google', 'yelp', 'facebook', 'trustpilot'] })
  @ApiQuery({ name: 'minStars', required: false, type: Number, description: 'Minimum star rating (1-5)' })
  @ApiOkResponse({ type: [ReviewDto] })
  async listReviews(
    @Req() req: any,
    @Query('limit') limit?: number,
    @Query('cursor') cursor?: string,
    @Query('source') source?: string,
    @Query('minStars') minStars?: number,
  ) {
    const organizationId = req.organizationId;
    return this.reviewsService.listReviews(
      organizationId,
      limit,
      cursor,
      source,
      minStars,
    );
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get review statistics and analytics' })
  @ApiOkResponse({ type: ReviewStatsDto })
  async getReviewStats(@Req() req: any) {
    const organizationId = req.organizationId;
    return this.reviewsService.getReviewStats(organizationId);
  }

  @Get('competitors')
  @ApiOperation({ summary: 'Get competitor benchmark comparison' })
  @ApiOkResponse({ type: [CompetitorBenchmarkDto] })
  async getCompetitorBenchmark(@Req() req: any) {
    const organizationId = req.organizationId;
    return this.reviewsService.getCompetitorBenchmark(organizationId);
  }

  @Post('import')
  @ApiOperation({ summary: 'Import reviews from external platform' })
  @ApiQuery({ name: 'source', enum: ['google', 'yelp', 'facebook'] })
  async importReviews(
    @Req() req: any,
    @Query('source') source: string,
  ) {
    const organizationId = req.organizationId;
    return this.reviewsService.importReviews(organizationId, source);
  }

  @Post('request')
  @ApiOperation({ summary: 'Send review request to contact' })
  async requestReview(
    @Req() req: any,
    @Body() dto: ReviewRequestDto,
  ) {
    const organizationId = req.organizationId;
    return this.reviewsService.requestReview(
      organizationId,
      dto.contactId,
      dto.platform,
      dto.customMessage,
      dto.delayMinutes,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get review by ID' })
  @ApiParam({ name: 'id', description: 'Review ID' })
  @ApiOkResponse({ type: ReviewDto })
  async getReviewById(
    @Req() req: any,
    @Param('id') reviewId: string,
  ) {
    const organizationId = req.organizationId;
    return this.reviewsService.getReviewById(organizationId, reviewId);
  }

  @Post(':id/reply')
  @ApiOperation({ summary: 'Reply to a review' })
  @ApiParam({ name: 'id', description: 'Review ID' })
  @ApiOkResponse({ type: ReviewDto })
  async replyToReview(
    @Req() req: any,
    @Param('id') reviewId: string,
    @Body() dto: CreateReviewReplyDto,
  ) {
    const organizationId = req.organizationId;
    return this.reviewsService.replyToReview(organizationId, reviewId, dto.message);
  }
}