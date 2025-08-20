/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SocialWebhookDto } from '../models/SocialWebhookDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class DefaultService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Facebook webhook verification
     * @returns any
     * @throws ApiError
     */
    public socialWebhookControllerVerifyFacebookWebhook(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/webhooks/social/facebook',
        });
    }
    /**
     * Receive Facebook webhook events
     * @returns any
     * @throws ApiError
     */
    public socialWebhookControllerReceiveFacebookWebhook({
        requestBody,
    }: {
        requestBody: SocialWebhookDto,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/webhooks/social/facebook',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Instagram webhook verification
     * @returns any
     * @throws ApiError
     */
    public socialWebhookControllerVerifyInstagramWebhook(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/webhooks/social/instagram',
        });
    }
    /**
     * Receive Instagram webhook events
     * @returns any
     * @throws ApiError
     */
    public socialWebhookControllerReceiveInstagramWebhook({
        requestBody,
    }: {
        requestBody: SocialWebhookDto,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/webhooks/social/instagram',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
