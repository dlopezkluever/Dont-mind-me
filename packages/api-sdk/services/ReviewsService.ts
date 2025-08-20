/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompetitorBenchmarkDto } from '../models/CompetitorBenchmarkDto';
import type { CreateReviewReplyDto } from '../models/CreateReviewReplyDto';
import type { ReviewDto } from '../models/ReviewDto';
import type { ReviewRequestDto } from '../models/ReviewRequestDto';
import type { ReviewStatsDto } from '../models/ReviewStatsDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class ReviewsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List reviews for organization
     * @returns ReviewDto
     * @throws ApiError
     */
    public reviewsControllerListReviews({
        limit,
        cursor,
        source,
        minStars,
    }: {
        /**
         * Number of items to return
         */
        limit?: number,
        /**
         * Pagination cursor
         */
        cursor?: string,
        source?: 'google' | 'yelp' | 'facebook' | 'trustpilot',
        /**
         * Minimum star rating (1-5)
         */
        minStars?: number,
    }): CancelablePromise<Array<ReviewDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/reviews',
            query: {
                'limit': limit,
                'cursor': cursor,
                'source': source,
                'minStars': minStars,
            },
        });
    }
    /**
     * Get review statistics and analytics
     * @returns ReviewStatsDto
     * @throws ApiError
     */
    public reviewsControllerGetReviewStats(): CancelablePromise<ReviewStatsDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/reviews/stats',
        });
    }
    /**
     * Get competitor benchmark comparison
     * @returns CompetitorBenchmarkDto
     * @throws ApiError
     */
    public reviewsControllerGetCompetitorBenchmark(): CancelablePromise<Array<CompetitorBenchmarkDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/reviews/competitors',
        });
    }
    /**
     * Import reviews from external platform
     * @returns any
     * @throws ApiError
     */
    public reviewsControllerImportReviews({
        source,
    }: {
        source: 'google' | 'yelp' | 'facebook',
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/reviews/import',
            query: {
                'source': source,
            },
        });
    }
    /**
     * Send review request to contact
     * @returns any
     * @throws ApiError
     */
    public reviewsControllerRequestReview({
        requestBody,
    }: {
        requestBody: ReviewRequestDto,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/reviews/request',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Get review by ID
     * @returns ReviewDto
     * @throws ApiError
     */
    public reviewsControllerGetReviewById({
        id,
    }: {
        /**
         * Review ID
         */
        id: string,
    }): CancelablePromise<ReviewDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/reviews/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Reply to a review
     * @returns ReviewDto
     * @throws ApiError
     */
    public reviewsControllerReplyToReview({
        id,
        requestBody,
    }: {
        /**
         * Review ID
         */
        id: string,
        requestBody: CreateReviewReplyDto,
    }): CancelablePromise<ReviewDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/reviews/{id}/reply',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
