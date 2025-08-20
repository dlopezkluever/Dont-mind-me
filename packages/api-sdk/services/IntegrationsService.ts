/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class IntegrationsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any List integration statuses
     * @throws ApiError
     */
    public integrationsControllerList({
        orgId,
    }: {
        orgId: any,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/orgs/{orgId}/integrations',
            path: {
                'orgId': orgId,
            },
        });
    }
    /**
     * @returns any Start OAuth flow and return authorization URL
     * @throws ApiError
     */
    public integrationsControllerConnect({
        redirectUri,
        provider,
        orgId,
    }: {
        redirectUri: string,
        provider: 'meta' | 'google_business',
        orgId: any,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/orgs/{orgId}/integrations/{provider}/connect',
            path: {
                'provider': provider,
                'orgId': orgId,
            },
            query: {
                'redirectUri': redirectUri,
            },
        });
    }
}
