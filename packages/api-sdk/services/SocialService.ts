/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ConnectSocialAccountDto } from '../models/ConnectSocialAccountDto';
import type { SendSocialMessageDto } from '../models/SendSocialMessageDto';
import type { SocialAccountDto } from '../models/SocialAccountDto';
import type { SocialConversationDto } from '../models/SocialConversationDto';
import type { SocialInsightsDto } from '../models/SocialInsightsDto';
import type { SocialMessageDto } from '../models/SocialMessageDto';
import type { SocialOAuthUrlDto } from '../models/SocialOAuthUrlDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class SocialService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List connected social accounts
     * @returns SocialAccountDto
     * @throws ApiError
     */
    public socialControllerGetAccounts(): CancelablePromise<Array<SocialAccountDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/social/accounts',
        });
    }
    /**
     * Connect a social media account
     * @returns SocialAccountDto
     * @throws ApiError
     */
    public socialControllerConnectAccount({
        requestBody,
    }: {
        requestBody: ConnectSocialAccountDto,
    }): CancelablePromise<SocialAccountDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/social/connect',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Disconnect a social media account
     * @returns any
     * @throws ApiError
     */
    public socialControllerDisconnectAccount({
        platform,
    }: {
        platform: 'facebook' | 'instagram',
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/social/disconnect/{platform}',
            path: {
                'platform': platform,
            },
        });
    }
    /**
     * Get OAuth URL for social platform
     * @returns SocialOAuthUrlDto
     * @throws ApiError
     */
    public socialControllerGetOAuthUrl({
        platform,
        redirectUrl,
    }: {
        platform: 'facebook' | 'instagram',
        redirectUrl: string,
    }): CancelablePromise<SocialOAuthUrlDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/social/oauth-url',
            query: {
                'platform': platform,
                'redirectUrl': redirectUrl,
            },
        });
    }
    /**
     * List social media conversations
     * @returns SocialConversationDto
     * @throws ApiError
     */
    public socialControllerGetConversations({
        platform,
        status,
    }: {
        platform?: 'facebook' | 'instagram',
        status?: 'active' | 'archived',
    }): CancelablePromise<Array<SocialConversationDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/social/conversations',
            query: {
                'platform': platform,
                'status': status,
            },
        });
    }
    /**
     * Get messages in a conversation
     * @returns SocialMessageDto
     * @throws ApiError
     */
    public socialControllerGetMessages({
        conversationId,
        limit,
    }: {
        /**
         * Conversation ID
         */
        conversationId: string,
        limit?: number,
    }): CancelablePromise<Array<SocialMessageDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/social/conversations/{conversationId}/messages',
            path: {
                'conversationId': conversationId,
            },
            query: {
                'limit': limit,
            },
        });
    }
    /**
     * Send a reply to a social conversation
     * @returns SocialMessageDto
     * @throws ApiError
     */
    public socialControllerSendReply({
        requestBody,
    }: {
        requestBody: SendSocialMessageDto,
    }): CancelablePromise<SocialMessageDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/social/reply',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Mark conversation messages as read
     * @returns any
     * @throws ApiError
     */
    public socialControllerMarkAsRead({
        conversationId,
    }: {
        /**
         * Conversation ID
         */
        conversationId: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'PUT',
            url: '/v1/social/conversations/{conversationId}/read',
            path: {
                'conversationId': conversationId,
            },
        });
    }
    /**
     * Get social media insights and analytics
     * @returns SocialInsightsDto
     * @throws ApiError
     */
    public socialControllerGetInsights(): CancelablePromise<SocialInsightsDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/social/insights',
        });
    }
}
