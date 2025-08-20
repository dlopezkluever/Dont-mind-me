import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/providers/prisma.service';
import {
  SuggestedReplyDto,
  SentimentAnalysisDto,
  CallSummaryDto,
  TagSuggestionsDto,
  FAQItemDto,
} from './dto/ai.dto';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(private readonly prisma: PrismaService) {}

  async suggestReply(
    organizationId: string,
    message: string,
    context?: string,
    tone: string = 'professional',
    contactInfo?: any,
  ): Promise<any> {
    this.logger.log(`Generating reply suggestion for org ${organizationId}`);

    // In production, this would call OpenAI API
    // For now, return structured mock responses based on message content
    const lowerMessage = message.toLowerCase();
    
    let suggestion = '';
    let alternatives: string[] = [];
    let confidence = 0.85;

    if (lowerMessage.includes('price') || lowerMessage.includes('cost')) {
      suggestion = tone === 'professional' 
        ? 'Thank you for your inquiry about pricing. Our standard plan starts at $199/month, which includes 1,500 SMS messages and 1,500 call minutes. Would you like me to provide more details about our pricing options?'
        : 'Hey! Our pricing starts at $199/month. This includes tons of features like SMS, calls, and review management. Want to know more?';
      alternatives = [
        'I\'d be happy to discuss our pricing options with you. When would be a good time for a quick call?',
        'Our pricing is very competitive. Can I send you our detailed pricing sheet?',
      ];
    } else if (lowerMessage.includes('appointment') || lowerMessage.includes('schedule')) {
      suggestion = 'I\'d be happy to help you schedule an appointment. What date and time work best for you?';
      alternatives = [
        'Let me check our availability. What days work best for your schedule?',
        'We have several openings this week. Would morning or afternoon work better for you?',
      ];
    } else if (lowerMessage.includes('complaint') || lowerMessage.includes('problem')) {
      suggestion = 'I\'m sorry to hear you\'re experiencing issues. I want to make this right for you. Could you please provide more details about the problem so I can assist you better?';
      alternatives = [
        'I apologize for the inconvenience. Let me look into this right away for you.',
        'Thank you for bringing this to our attention. We take all feedback seriously and will address this immediately.',
      ];
      confidence = 0.92;
    } else {
      suggestion = 'Thank you for reaching out. How can I assist you today?';
      alternatives = [
        'Thanks for your message. I\'m here to help!',
        'I appreciate you contacting us. What can I do for you?',
      ];
      confidence = 0.75;
    }

    // Store AI interaction for analytics
    await this.prisma.eventOutbox.create({
      data: {
        organizationId,
        aggregateType: 'ai_suggestion',
        aggregateId: `ai_${Date.now()}`,
        eventType: 'reply_suggested',
        payload: { message, suggestion, tone },
        dedupeKey: `ai_reply_${organizationId}_${Date.now()}`,
        status: 'sent',
      },
    });

    return { suggestion, alternatives, confidence };
  }

  async analyzeSentiment(
    organizationId: string,
    text: string,
    source?: string,
  ): Promise<any> {
    this.logger.log(`Analyzing sentiment for org ${organizationId}`);

    // Mock sentiment analysis - in production, use OpenAI or AWS Comprehend
    const lowerText = text.toLowerCase();
    
    let sentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
    let score = 0;
    let emotions: string[] = [];
    let topics: string[] = [];
    let urgency: 'low' | 'medium' | 'high' = 'low';
    let satisfaction: number | undefined;

    // Simple keyword-based analysis
    const positiveWords = ['great', 'excellent', 'happy', 'satisfied', 'thank', 'love', 'perfect', 'amazing'];
    const negativeWords = ['bad', 'terrible', 'angry', 'frustrated', 'disappointed', 'hate', 'awful', 'worst'];
    const urgentWords = ['urgent', 'asap', 'immediately', 'emergency', 'critical'];

    const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
    const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;
    const hasUrgent = urgentWords.some(word => lowerText.includes(word));

    if (positiveCount > negativeCount) {
      sentiment = 'positive';
      score = Math.min(1, positiveCount * 0.3);
      emotions = ['satisfied', 'happy'];
      satisfaction = Math.min(10, 7 + positiveCount);
    } else if (negativeCount > positiveCount) {
      sentiment = 'negative';
      score = Math.max(-1, negativeCount * -0.3);
      emotions = ['frustrated', 'disappointed'];
      satisfaction = Math.max(0, 3 - negativeCount);
    } else {
      score = 0;
      emotions = ['neutral'];
      satisfaction = 5;
    }

    if (hasUrgent) {
      urgency = 'high';
      emotions.push('anxious');
    } else if (negativeCount > 1) {
      urgency = 'medium';
    }

    // Detect topics
    if (lowerText.includes('price') || lowerText.includes('cost')) topics.push('pricing');
    if (lowerText.includes('appointment') || lowerText.includes('schedule')) topics.push('scheduling');
    if (lowerText.includes('service')) topics.push('service');
    if (lowerText.includes('product')) topics.push('product');

    return {
      sentiment,
      score,
      emotions,
      topics,
      urgency,
      satisfaction,
    };
  }

  async summarizeCall(
    organizationId: string,
    transcript: string,
    duration?: number,
    includeActionItems: boolean = true,
  ): Promise<any> {
    this.logger.log(`Summarizing call for org ${organizationId}`);

    // Mock call summarization - in production, use OpenAI
    const sentences = transcript.split('. ').filter(s => s.length > 0);
    const wordCount = transcript.split(' ').length;
    
    // Extract key information
    const keyPoints: string[] = [];
    const actionItems: string[] = [];
    const concerns: string[] = [];
    const followUpSuggestions: string[] = [];

    // Simple extraction based on patterns
    sentences.forEach(sentence => {
      const lower = sentence.toLowerCase();
      
      if (lower.includes('will') || lower.includes('going to')) {
        actionItems.push(sentence.slice(0, 100));
      }
      if (lower.includes('problem') || lower.includes('issue') || lower.includes('concern')) {
        concerns.push(sentence.slice(0, 100));
      }
      if (sentences.indexOf(sentence) < 3 || lower.includes('important')) {
        keyPoints.push(sentence.slice(0, 100));
      }
    });

    // Generate summary
    const summary = `Call duration: ${duration ? Math.round(duration / 60) : 'unknown'} minutes. ` +
      `Discussed ${keyPoints.length} main topics. ` +
      `${concerns.length > 0 ? `Customer expressed ${concerns.length} concern(s). ` : ''}` +
      `${actionItems.length > 0 ? `${actionItems.length} action item(s) identified.` : 'No specific action items identified.'}`;

    // Determine outcome
    let outcome: string = 'pending';
    if (actionItems.length === 0 && concerns.length === 0) {
      outcome = 'resolved';
    } else if (concerns.length > 2) {
      outcome = 'escalated';
    }

    // Generate follow-up suggestions
    if (concerns.length > 0) {
      followUpSuggestions.push('Follow up within 24 hours to address concerns');
    }
    if (actionItems.length > 0) {
      followUpSuggestions.push('Complete action items and update customer');
    }
    followUpSuggestions.push('Send summary email to customer');

    return {
      summary,
      keyPoints: keyPoints.slice(0, 5),
      actionItems: includeActionItems ? actionItems.slice(0, 5) : [],
      concerns: concerns.slice(0, 3),
      followUpSuggestions: followUpSuggestions.slice(0, 3),
      outcome,
    };
  }

  async suggestTags(
    organizationId: string,
    content: string,
    contentType?: string,
    existingTags?: string[],
  ): Promise<any> {
    this.logger.log(`Suggesting tags for org ${organizationId}`);

    const tags: string[] = [];
    const lowerContent = content.toLowerCase();

    // Category detection
    let primary = 'general';
    let secondary: string | undefined;
    let priority: 'low' | 'medium' | 'high' = 'low';
    let department: string | undefined;

    // Tag extraction based on content
    if (lowerContent.includes('appointment') || lowerContent.includes('schedule')) {
      tags.push('scheduling');
      primary = 'appointment';
      department = 'scheduling';
    }
    if (lowerContent.includes('payment') || lowerContent.includes('bill')) {
      tags.push('billing');
      primary = 'financial';
      department = 'billing';
      priority = 'medium';
    }
    if (lowerContent.includes('urgent') || lowerContent.includes('asap')) {
      tags.push('urgent');
      priority = 'high';
    }
    if (lowerContent.includes('complaint') || lowerContent.includes('problem')) {
      tags.push('complaint');
      secondary = 'customer-service';
      department = 'support';
      priority = 'high';
    }
    if (lowerContent.includes('new customer') || lowerContent.includes('first time')) {
      tags.push('new-customer');
      tags.push('onboarding');
      secondary = 'sales';
    }

    // Add content type tag
    if (contentType) {
      tags.push(contentType);
    }

    // Merge with existing tags if provided
    if (existingTags && existingTags.length > 0) {
      existingTags.forEach(tag => {
        if (!tags.includes(tag)) {
          tags.push(tag);
        }
      });
    }

    return {
      tags: tags.slice(0, 10),
      categories: { primary, secondary },
      priority,
      department,
    };
  }

  async generateFAQs(
    organizationId: string,
    messages: string[],
    maxFAQs: number = 10,
  ): Promise<FAQItemDto[]> {
    this.logger.log(`Generating FAQs for org ${organizationId}`);

    // In production, this would analyze message patterns with AI
    // For now, return common FAQs based on keyword frequency
    const questionPatterns: Map<string, { question: string; answer: string; category: string }> = new Map([
      ['hours', {
        question: 'What are your business hours?',
        answer: 'We are open Monday through Friday from 9 AM to 6 PM, and Saturday from 10 AM to 4 PM.',
        category: 'business-info',
      }],
      ['price', {
        question: 'What are your prices?',
        answer: 'Our pricing varies based on the service. Please contact us for a detailed quote.',
        category: 'pricing',
      }],
      ['appointment', {
        question: 'How do I schedule an appointment?',
        answer: 'You can schedule an appointment by calling us, texting us, or using our online booking system.',
        category: 'scheduling',
      }],
      ['location', {
        question: 'Where are you located?',
        answer: 'We have multiple locations. Please visit our website for the nearest location to you.',
        category: 'business-info',
      }],
      ['cancel', {
        question: 'How do I cancel or reschedule?',
        answer: 'Please contact us at least 24 hours in advance to cancel or reschedule your appointment.',
        category: 'scheduling',
      }],
    ]);

    const faqs: FAQItemDto[] = [];
    const keywordCounts = new Map<string, number>();

    // Count keyword occurrences
    messages.forEach(message => {
      const lower = message.toLowerCase();
      questionPatterns.forEach((faq, keyword) => {
        if (lower.includes(keyword)) {
          keywordCounts.set(keyword, (keywordCounts.get(keyword) || 0) + 1);
        }
      });
    });

    // Sort by frequency and create FAQs
    const sortedKeywords = Array.from(keywordCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, maxFAQs);

    sortedKeywords.forEach(([keyword, count]) => {
      const faqData = questionPatterns.get(keyword);
      if (faqData) {
        faqs.push({
          question: faqData.question,
          answer: faqData.answer,
          frequency: count,
          category: faqData.category,
        });
      }
    });

    // Add some default FAQs if we don't have enough
    if (faqs.length < 5) {
      const defaults = Array.from(questionPatterns.values()).slice(0, 5 - faqs.length);
      defaults.forEach(faq => {
        faqs.push({
          question: faq.question,
          answer: faq.answer,
          frequency: 0,
          category: faq.category,
        });
      });
    }

    return faqs;
  }
}