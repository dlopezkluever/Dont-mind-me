/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateWidgetConfigDto } from '../models/CreateWidgetConfigDto';
import type { WidgetAnalyticsDto } from '../models/WidgetAnalyticsDto';
import type { WidgetConfigDto } from '../models/WidgetConfigDto';
import type { WidgetEmbedCodeDto } from '../models/WidgetEmbedCodeDto';
import type { WidgetInitDto } from '../models/WidgetInitDto';
import type { WidgetMessageDto } from '../models/WidgetMessageDto';
import type { WidgetResponseDto } from '../models/WidgetResponseDto';
import type { WidgetSessionDto } from '../models/WidgetSessionDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class WidgetService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Initialize widget session
     * @returns WidgetSessionDto
     * @throws ApiError
     */
    public widgetControllerInitWidget({
        requestBody,
    }: {
        requestBody: WidgetInitDto,
    }): CancelablePromise<WidgetSessionDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/widget/init',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Send message from widget
     * @returns WidgetResponseDto
     * @throws ApiError
     */
    public widgetControllerSendMessage({
        xWidgetKey,
        requestBody,
    }: {
        xWidgetKey: string,
        requestBody: WidgetMessageDto,
    }): CancelablePromise<WidgetResponseDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/widget/message',
            headers: {
                'x-widget-key': xWidgetKey,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Get widget configuration
     * @returns WidgetConfigDto
     * @throws ApiError
     */
    public widgetControllerGetConfig(): CancelablePromise<WidgetConfigDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/widget/config',
        });
    }
    /**
     * Create widget configuration
     * @returns WidgetConfigDto
     * @throws ApiError
     */
    public widgetControllerCreateConfig({
        requestBody,
    }: {
        requestBody: CreateWidgetConfigDto,
    }): CancelablePromise<WidgetConfigDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/widget/config',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Update widget configuration
     * @returns WidgetConfigDto
     * @throws ApiError
     */
    public widgetControllerUpdateConfig(): CancelablePromise<WidgetConfigDto> {
        return this.httpRequest.request({
            method: 'PUT',
            url: '/v1/widget/config',
        });
    }
    /**
     * Get widget embed code
     * @returns WidgetEmbedCodeDto
     * @throws ApiError
     */
    public widgetControllerGetEmbedCode(): CancelablePromise<WidgetEmbedCodeDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/widget/embed-code',
        });
    }
    /**
     * Get widget usage analytics
     * @returns WidgetAnalyticsDto
     * @throws ApiError
     */
    public widgetControllerGetAnalytics(): CancelablePromise<WidgetAnalyticsDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/widget/analytics',
        });
    }
}
