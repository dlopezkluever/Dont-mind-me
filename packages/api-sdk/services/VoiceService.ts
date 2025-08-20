/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class VoiceService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any Twilio Access Token for web/mobile clients
     * @throws ApiError
     */
    public voiceControllerGetToken(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/voice/token',
        });
    }
    /**
     * @returns any
     * @throws ApiError
     */
    public voiceControllerInboundTwiml({
        to,
        from,
        callSid,
    }: {
        to: string,
        from: string,
        callSid: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/voice/inbound-twiml',
            query: {
                'To': to,
                'From': from,
                'CallSid': callSid,
            },
        });
    }
    /**
     * @returns any
     * @throws ApiError
     */
    public voiceControllerBridgeTwiml(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/voice/bridge-twiml',
        });
    }
    /**
     * @returns any
     * @throws ApiError
     */
    public voiceControllerOutboundTwiml({
        to,
        from,
    }: {
        to: string,
        from: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/voice/outbound-twiml',
            query: {
                'To': to,
                'From': from,
            },
        });
    }
    /**
     * @returns any
     * @throws ApiError
     */
    public voiceControllerQueueWait(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/voice/queue-wait',
        });
    }
    /**
     * @returns any
     * @throws ApiError
     */
    public voiceControllerQueueWaitPost(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/voice/queue-wait',
        });
    }
}
