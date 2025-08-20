/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateTemplateDto } from '../models/CreateTemplateDto';
import type { TemplateDto } from '../models/TemplateDto';
import type { TemplateInsightsDto } from '../models/TemplateInsightsDto';
import type { TemplateResponseDto } from '../models/TemplateResponseDto';
import type { UpdateTemplateDto } from '../models/UpdateTemplateDto';
import type { UseTemplateDto } from '../models/UseTemplateDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class TemplatesService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List message templates
     * @returns TemplateDto
     * @throws ApiError
     */
    public templatesControllerListTemplates({
        category,
        channel,
        tag,
        active,
    }: {
        category?: 'greeting' | 'response' | 'followup' | 'closing' | 'custom',
        channel?: 'sms' | 'email' | 'social' | 'widget',
        tag?: string,
        active?: boolean,
    }): CancelablePromise<Array<TemplateDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/templates',
            query: {
                'category': category,
                'channel': channel,
                'tag': tag,
                'active': active,
            },
        });
    }
    /**
     * Create a new template
     * @returns TemplateDto
     * @throws ApiError
     */
    public templatesControllerCreateTemplate({
        requestBody,
    }: {
        requestBody: CreateTemplateDto,
    }): CancelablePromise<TemplateDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/templates',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Get default template suggestions
     * @returns TemplateDto
     * @throws ApiError
     */
    public templatesControllerGetDefaultTemplates(): CancelablePromise<Array<TemplateDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/templates/defaults',
        });
    }
    /**
     * Get template usage insights
     * @returns TemplateInsightsDto
     * @throws ApiError
     */
    public templatesControllerGetInsights(): CancelablePromise<TemplateInsightsDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/templates/insights',
        });
    }
    /**
     * Use a template with variable substitution
     * @returns TemplateResponseDto
     * @throws ApiError
     */
    public templatesControllerUseTemplate({
        requestBody,
    }: {
        requestBody: UseTemplateDto,
    }): CancelablePromise<TemplateResponseDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/templates/use',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Get template by ID
     * @returns TemplateDto
     * @throws ApiError
     */
    public templatesControllerGetTemplateById({
        id,
    }: {
        /**
         * Template ID
         */
        id: string,
    }): CancelablePromise<TemplateDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/templates/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Update a template
     * @returns TemplateDto
     * @throws ApiError
     */
    public templatesControllerUpdateTemplate({
        id,
        requestBody,
    }: {
        /**
         * Template ID
         */
        id: string,
        requestBody: UpdateTemplateDto,
    }): CancelablePromise<TemplateDto> {
        return this.httpRequest.request({
            method: 'PUT',
            url: '/v1/templates/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Delete a template
     * @returns any
     * @throws ApiError
     */
    public templatesControllerDeleteTemplate({
        id,
    }: {
        /**
         * Template ID
         */
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/templates/{id}',
            path: {
                'id': id,
            },
        });
    }
}
