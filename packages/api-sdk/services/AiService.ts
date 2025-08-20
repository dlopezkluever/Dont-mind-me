/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AnalyzeSentimentDto } from '../models/AnalyzeSentimentDto';
import type { AutoTagDto } from '../models/AutoTagDto';
import type { CallSummaryDto } from '../models/CallSummaryDto';
import type { FAQItemDto } from '../models/FAQItemDto';
import type { GenerateFAQDto } from '../models/GenerateFAQDto';
import type { SentimentAnalysisDto } from '../models/SentimentAnalysisDto';
import type { SuggestedReplyDto } from '../models/SuggestedReplyDto';
import type { SuggestReplyDto } from '../models/SuggestReplyDto';
import type { SummarizeCallDto } from '../models/SummarizeCallDto';
import type { TagSuggestionsDto } from '../models/TagSuggestionsDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class AiService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Generate AI-powered reply suggestions
     * @returns SuggestedReplyDto
     * @throws ApiError
     */
    public aiControllerSuggestReply({
        requestBody,
    }: {
        requestBody: SuggestReplyDto,
    }): CancelablePromise<SuggestedReplyDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/ai/suggest-reply',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Analyze sentiment and emotions in text
     * @returns SentimentAnalysisDto
     * @throws ApiError
     */
    public aiControllerAnalyzeSentiment({
        requestBody,
    }: {
        requestBody: AnalyzeSentimentDto,
    }): CancelablePromise<SentimentAnalysisDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/ai/analyze-sentiment',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Generate AI summary of call transcript
     * @returns CallSummaryDto
     * @throws ApiError
     */
    public aiControllerSummarizeCall({
        requestBody,
    }: {
        requestBody: SummarizeCallDto,
    }): CancelablePromise<CallSummaryDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/ai/summarize-call',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Auto-generate tags and categories for content
     * @returns TagSuggestionsDto
     * @throws ApiError
     */
    public aiControllerSuggestTags({
        requestBody,
    }: {
        requestBody: AutoTagDto,
    }): CancelablePromise<TagSuggestionsDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/ai/suggest-tags',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Generate FAQ suggestions from historical messages
     * @returns FAQItemDto
     * @throws ApiError
     */
    public aiControllerGenerateFaQs({
        requestBody,
    }: {
        requestBody: GenerateFAQDto,
    }): CancelablePromise<Array<FAQItemDto>> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/ai/generate-faqs',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
