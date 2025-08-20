/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class RealtimeService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any Server-Sent Events stream
     * @throws ApiError
     */
    public realtimeControllerStream(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/realtime/stream',
        });
    }
}
