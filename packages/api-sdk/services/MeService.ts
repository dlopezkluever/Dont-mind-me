/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class MeService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any Organizations current user belongs to
     * @throws ApiError
     */
    public meControllerListOrgs(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/me/orgs',
        });
    }
}
