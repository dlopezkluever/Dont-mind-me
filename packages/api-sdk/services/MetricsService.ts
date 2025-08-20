/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class MetricsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any Organization dashboard metrics
     * @throws ApiError
     */
    public metricsControllerGetMetrics(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/orgs/me/metrics',
        });
    }
}
