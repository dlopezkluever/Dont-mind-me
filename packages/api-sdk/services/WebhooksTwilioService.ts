/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class WebhooksTwilioService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any
     * @throws ApiError
     */
    public twilioWebhooksControllerVoice({
        xTwilioSignature,
    }: {
        xTwilioSignature: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/webhooks/twilio/voice',
            headers: {
                'x-twilio-signature': xTwilioSignature,
            },
        });
    }
    /**
     * @returns any
     * @throws ApiError
     */
    public twilioWebhooksControllerSms({
        xTwilioSignature,
    }: {
        xTwilioSignature: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/webhooks/twilio/sms',
            headers: {
                'x-twilio-signature': xTwilioSignature,
            },
        });
    }
    /**
     * @returns any
     * @throws ApiError
     */
    public twilioWebhooksControllerStatus({
        xTwilioSignature,
    }: {
        xTwilioSignature: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/webhooks/twilio/status',
            headers: {
                'x-twilio-signature': xTwilioSignature,
            },
        });
    }
}
