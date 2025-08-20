import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';

export class SuggestReplyDto {
  @ApiProperty({ description: 'Original message to reply to' })
  @IsString()
  message!: string;

  @ApiProperty({ description: 'Conversation context', required: false })
  @IsOptional()
  @IsString()
  context?: string;

  @ApiProperty({ 
    description: 'Tone of the reply', 
    enum: ['professional', 'friendly', 'casual', 'formal'],
    required: false,
    default: 'professional'
  })
  @IsOptional()
  @IsEnum(['professional', 'friendly', 'casual', 'formal'])
  tone?: string;

  @ApiProperty({ description: 'Contact information', required: false })
  @IsOptional()
  @IsObject()
  contactInfo?: {
    name?: string;
    previousInteractions?: number;
  };
}

export class SuggestedReplyDto {
  @ApiProperty({ description: 'Suggested reply text' })
  suggestion!: string;

  @ApiProperty({ description: 'Alternative suggestions', type: [String] })
  alternatives!: string[];

  @ApiProperty({ description: 'Confidence score (0-1)' })
  confidence!: number
}

export class AnalyzeSentimentDto {
  @ApiProperty({ description: 'Text to analyze' })
  @IsString()
  text!: string;

  @ApiProperty({ description: 'Source of the text', enum: ['message', 'review', 'call'], required: false })
  @IsOptional()
  @IsEnum(['message', 'review', 'call'])
  source?: string;
}

export class SentimentAnalysisDto {
  @ApiProperty({ description: 'Overall sentiment', enum: ['positive', 'neutral', 'negative'] })
  sentiment!: 'positive' | 'neutral' | 'negative';

  @ApiProperty({ description: 'Sentiment score (-1 to 1)' })
  score!: number

  @ApiProperty({ description: 'Detected emotions', type: [String] })
  emotions!: string[];

  @ApiProperty({ description: 'Key topics identified', type: [String] })
  topics!: string[];

  @ApiProperty({ description: 'Urgency level', enum: ['low', 'medium', 'high'] })
  urgency!: 'low' | 'medium' | 'high';

  @ApiProperty({ description: 'Customer satisfaction indicator (0-10)', required: false })
  satisfaction?: number
}

export class SummarizeCallDto {
  @ApiProperty({ description: 'Call transcript to summarize' })
  @IsString()
  transcript!: string;

  @ApiProperty({ description: 'Call duration in seconds', required: false })
  @IsOptional()
  duration?: number

  @ApiProperty({ description: 'Include action items', required: false, default: true })
  @IsOptional()
  includeActionItems?: boolean
}

export class CallSummaryDto {
  @ApiProperty({ description: 'Brief summary of the call' })
  summary!: string;

  @ApiProperty({ description: 'Key points discussed', type: [String] })
  keyPoints!: string[];

  @ApiProperty({ description: 'Action items identified', type: [String] })
  actionItems!: string[];

  @ApiProperty({ description: 'Customer concerns', type: [String] })
  concerns!: string[];

  @ApiProperty({ description: 'Suggested follow-up actions', type: [String] })
  followUpSuggestions!: string[];

  @ApiProperty({ description: 'Call outcome', enum: ['resolved', 'pending', 'escalated', 'no-action'] })
  outcome!: string;
}

export class AutoTagDto {
  @ApiProperty({ description: 'Content to analyze for tags' })
  @IsString()
  content!: string;

  @ApiProperty({ description: 'Type of content', enum: ['message', 'call', 'review'], required: false })
  @IsOptional()
  @IsEnum(['message', 'call', 'review'])
  contentType?: string;

  @ApiProperty({ description: 'Existing tags to consider', type: [String], required: false })
  @IsOptional()
  existingTags?: string[];
}

export class TagSuggestionsDto {
  @ApiProperty({ description: 'Suggested tags', type: [String] })
  tags!: string[];

  @ApiProperty({ description: 'Category classifications' })
  categories!: {
    primary: string;
    secondary?: string;
  };

  @ApiProperty({ description: 'Priority level', enum: ['low', 'medium', 'high'] })
  priority!: string;

  @ApiProperty({ description: 'Department routing suggestion', required: false })
  department?: string;
}

export class GenerateFAQDto {
  @ApiProperty({ description: 'Historical messages to analyze', type: [String] })
  messages!: string[];

  @ApiProperty({ description: 'Maximum number of FAQs to generate', default: 10 })
  @IsOptional()
  maxFAQs?: number
}

export class FAQItemDto {
  @ApiProperty({ description: 'Question' })
  question!: string;

  @ApiProperty({ description: 'Answer' })
  answer!: string;

  @ApiProperty({ description: 'Frequency score' })
  frequency!: number

  @ApiProperty({ description: 'Category' })
  category!: string;
}