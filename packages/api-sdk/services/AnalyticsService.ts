/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AgentPerformanceDto } from '../models/AgentPerformanceDto';
import type { ChannelPerformanceDto } from '../models/ChannelPerformanceDto';
import type { ConversionMetricsDto } from '../models/ConversionMetricsDto';
import type { CustomerInsightsDto } from '../models/CustomerInsightsDto';
import type { ReportGenerationDto } from '../models/ReportGenerationDto';
import type { ResponseTimeMetricsDto } from '../models/ResponseTimeMetricsDto';
import type { TrendAnalyticsDto } from '../models/TrendAnalyticsDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class AnalyticsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Get response time metrics
     * @returns ResponseTimeMetricsDto
     * @throws ApiError
     */
    public analyticsControllerGetResponseTimeMetrics({
        startDate,
        endDate,
    }: {
        startDate?: string,
        endDate?: string,
    }): CancelablePromise<ResponseTimeMetricsDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/analytics/response-time',
            query: {
                'startDate': startDate,
                'endDate': endDate,
            },
        });
    }
    /**
     * Get lead conversion metrics
     * @returns ConversionMetricsDto
     * @throws ApiError
     */
    public analyticsControllerGetConversionMetrics({
        startDate,
        endDate,
    }: {
        startDate?: string,
        endDate?: string,
    }): CancelablePromise<ConversionMetricsDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/analytics/conversion',
            query: {
                'startDate': startDate,
                'endDate': endDate,
            },
        });
    }
    /**
     * Get trend analytics over time
     * @returns TrendAnalyticsDto
     * @throws ApiError
     */
    public analyticsControllerGetTrendAnalytics({
        days,
    }: {
        /**
         * Number of days to analyze (default 30)
         */
        days?: number,
    }): CancelablePromise<TrendAnalyticsDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/analytics/trends',
            query: {
                'days': days,
            },
        });
    }
    /**
     * Get performance metrics by channel
     * @returns ChannelPerformanceDto
     * @throws ApiError
     */
    public analyticsControllerGetChannelPerformance(): CancelablePromise<Array<ChannelPerformanceDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/analytics/channels',
        });
    }
    /**
     * Get agent performance metrics
     * @returns AgentPerformanceDto
     * @throws ApiError
     */
    public analyticsControllerGetAgentPerformance(): CancelablePromise<Array<AgentPerformanceDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/analytics/agents',
        });
    }
    /**
     * Get customer insights and segmentation
     * @returns CustomerInsightsDto
     * @throws ApiError
     */
    public analyticsControllerGetCustomerInsights(): CancelablePromise<CustomerInsightsDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/analytics/customers',
        });
    }
    /**
     * Generate and export analytics report
     * @returns any
     * @throws ApiError
     */
    public analyticsControllerGenerateReport({
        requestBody,
    }: {
        requestBody: ReportGenerationDto,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/analytics/generate-report',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
