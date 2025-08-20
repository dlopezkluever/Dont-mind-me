import { ApiProperty } from '@nestjs/swagger';

export class ReviewDto {
  @ApiProperty({ description: 'Review ID' })
  id!: string;

  @ApiProperty({ description: 'Organization ID' })
  organizationId!: string;

  @ApiProperty({ description: 'Contact ID if linked to a contact', required: false })
  contactId?: string;

  @ApiProperty({ description: 'Review source platform', enum: ['google', 'yelp', 'facebook', 'trustpilot'] })
  source!: string;

  @ApiProperty({ description: 'Star rating (1-5)', minimum: 1, maximum: 5 })
  stars!: number

  @ApiProperty({ description: 'Review message', required: false })
  message?: string;

  @ApiProperty({ description: 'Business reply to the review', required: false })
  reply?: string;

  @ApiProperty({ description: 'External platform review ID' })
  externalId!: string;

  @ApiProperty({ description: 'Reviewer name', required: false })
  reviewerName?: string;

  @ApiProperty({ description: 'Review creation date' })
  createdAt!: Date

  @ApiProperty({ description: 'Last update date' })
  updatedAt!: Date
}

export class CreateReviewReplyDto {
  @ApiProperty({ description: 'Reply message to post' })
  message!: string;
}

export class ReviewStatsDto {
  @ApiProperty({ description: 'Average star rating' })
  averageRating!: number

  @ApiProperty({ description: 'Total number of reviews' })
  totalReviews!: number

  @ApiProperty({ description: 'Reviews by star rating' })
  ratingDistribution!: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };

  @ApiProperty({ description: 'Response rate percentage' })
  responseRate!: number

  @ApiProperty({ description: 'Average response time in hours', required: false })
  averageResponseTime?: number
}

export class ReviewRequestDto {
  @ApiProperty({ description: 'Contact ID to send review request to' })
  contactId!: string;

  @ApiProperty({ description: 'Platform to request review on', enum: ['google', 'yelp', 'facebook'] })
  platform!: string;

  @ApiProperty({ description: 'Custom message to include', required: false })
  customMessage?: string;

  @ApiProperty({ description: 'Delay in minutes before sending', required: false, default: 0 })
  delayMinutes?: number
}

export class CompetitorBenchmarkDto {
  @ApiProperty({ description: 'Competitor business name' })
  name!: string;

  @ApiProperty({ description: 'Average rating' })
  averageRating!: number

  @ApiProperty({ description: 'Total reviews' })
  totalReviews!: number

  @ApiProperty({ description: 'Review growth rate (monthly %)' })
  growthRate!: number

  @ApiProperty({ description: 'Response rate' })
  responseRate!: number
}