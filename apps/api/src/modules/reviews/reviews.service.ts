import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/providers/prisma.service';
import { SqsService } from '../../common/providers/sqs.service';
import { ReviewDto, ReviewStatsDto, CompetitorBenchmarkDto } from './dto/review.dto';

@Injectable()
export class ReviewsService {
  private readonly logger = new Logger(ReviewsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly sqs: SqsService,
  ) {}

  async listReviews(
    organizationId: string,
    limit: number = 50,
    cursor?: string,
    source?: string,
    minStars?: number,
  ) {
    const where: any = { organizationId };
    if (source) where.source = source;
    if (minStars) where.stars = { gte: minStars };

    const items = await this.prisma.review.findMany({
      where,
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        contact: {
          select: { id: true, name: true, phone: true, email: true },
        },
      },
    });

    const hasMore = items.length > limit;
    const reviews = hasMore ? items.slice(0, -1) : items;
    const nextCursor = hasMore ? reviews[reviews.length - 1].id : undefined;

    return {
      items: reviews.map(this.mapToDto),
      nextCursor,
    };
  }

  async getReviewById(organizationId: string, reviewId: string) {
    const review = await this.prisma.review.findFirst({
      where: { id: reviewId, organizationId },
      include: {
        contact: {
          select: { id: true, name: true, phone: true, email: true },
        },
      },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return this.mapToDto(review);
  }

  async replyToReview(organizationId: string, reviewId: string, reply: string) {
    const review = await this.prisma.review.findFirst({
      where: { id: reviewId, organizationId },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    const updated = await this.prisma.review.update({
      where: { id: reviewId },
      data: { reply, updatedAt: new Date() },
    });

    // Queue job to post reply to external platform
    const queueUrl = process.env.SQS_JOBS_QUEUE_URL || '';
    await this.sqs.send(queueUrl, {
      type: 'REVIEW_REPLY',
      organizationId,
      reviewId,
      platform: review.source,
      externalId: review.externalId,
      reply,
    }, `review_reply_${reviewId}`);

    this.logger.log(`Queued reply for review ${reviewId} on ${review.source}`);

    return this.mapToDto(updated);
  }

  async importReviews(organizationId: string, source: string) {
    // Queue job to import reviews from external platform
    const queueUrl = process.env.SQS_JOBS_QUEUE_URL || '';
    await this.sqs.send(queueUrl, {
      type: 'REVIEW_IMPORT',
      organizationId,
      source,
    }, `review_import_${organizationId}_${source}`);

    this.logger.log(`Queued review import for org ${organizationId} from ${source}`);

    return { message: `Review import from ${source} has been queued` };
  }

  async getReviewStats(organizationId: string): Promise<any> {
    const [reviews, reviewsWithReplies] = await Promise.all([
      this.prisma.review.findMany({
        where: { organizationId },
        select: { stars: true, reply: true, createdAt: true, updatedAt: true },
      }),
      this.prisma.review.count({
        where: { organizationId, reply: { not: null } },
      }),
    ]);

    const totalReviews = reviews.length;
    if (totalReviews === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        responseRate: 0,
      };
    }

    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let totalStars = 0;
    let totalResponseTime = 0;
    let responseTimeCount = 0;

    reviews.forEach((review) => {
      totalStars += review.stars;
      ratingDistribution[review.stars as 1 | 2 | 3 | 4 | 5]++;

      if (review.reply) {
        const responseTime = review.updatedAt.getTime() - review.createdAt.getTime();
        totalResponseTime += responseTime;
        responseTimeCount++;
      }
    });

    return {
      averageRating: Math.round((totalStars / totalReviews) * 10) / 10,
      totalReviews,
      ratingDistribution,
      responseRate: Math.round((reviewsWithReplies / totalReviews) * 100),
      averageResponseTime: responseTimeCount > 0 
        ? Math.round(totalResponseTime / responseTimeCount / 1000 / 3600) // Convert to hours
        : undefined,
    };
  }

  async requestReview(
    organizationId: string,
    contactId: string,
    platform: string,
    customMessage?: string,
    delayMinutes: number = 0,
  ) {
    const contact = await this.prisma.contact.findFirst({
      where: { id: contactId, organizationId },
    });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    if (!contact.phone && !contact.email) {
      throw new BadRequestException('Contact has no phone or email to send review request');
    }

    // Queue review request
    const queueUrl = process.env.SQS_JOBS_QUEUE_URL || '';
    await this.sqs.send(queueUrl, {
      type: 'REVIEW_REQUEST',
      organizationId,
      contactId,
      platform,
      customMessage,
      scheduledFor: new Date(Date.now() + delayMinutes * 60 * 1000).toISOString(),
    }, `review_request_${contactId}_${platform}`);

    this.logger.log(`Queued review request for contact ${contactId} on ${platform}`);

    return { 
      message: `Review request scheduled`,
      scheduledFor: new Date(Date.now() + delayMinutes * 60 * 1000),
    };
  }

  async getCompetitorBenchmark(organizationId: string): Promise<CompetitorBenchmarkDto[]> {
    // This would typically integrate with external APIs or scraping services
    // For now, return mock data structure
    const orgStats = await this.getReviewStats(organizationId);

    // Mock competitor data - in production, this would come from external sources
    return [
      {
        name: 'Your Business',
        averageRating: orgStats.averageRating,
        totalReviews: orgStats.totalReviews,
        growthRate: 0, // Would calculate from historical data
        responseRate: orgStats.responseRate,
      },
      {
        name: 'Competitor A',
        averageRating: 4.3,
        totalReviews: 245,
        growthRate: 5.2,
        responseRate: 65,
      },
      {
        name: 'Competitor B',
        averageRating: 4.1,
        totalReviews: 189,
        growthRate: 3.8,
        responseRate: 45,
      },
    ];
  }

  private mapToDto(review: any): ReviewDto {
    return {
      id: review.id,
      organizationId: review.organizationId,
      contactId: review.contactId,
      source: review.source,
      stars: review.stars,
      message: review.message,
      reply: review.reply,
      externalId: review.externalId,
      reviewerName: review.contact?.name || review.metadata?.reviewerName,
      createdAt: review.createdAt,
      updatedAt: review.updatedAt,
    };
  }
}