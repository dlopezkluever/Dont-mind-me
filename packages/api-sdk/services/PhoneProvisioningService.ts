/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class PhoneProvisioningService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any List phone channels (voice and sms) for the organization
     * @throws ApiError
     */
    public phoneProvisioningControllerListNumbers({
        orgId,
        type,
        status,
    }: {
        /**
         * Organization ID
         */
        orgId: string,
        type: string,
        status: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/orgs/{orgId}/channels/phone',
            path: {
                'orgId': orgId,
            },
            query: {
                'type': type,
                'status': status,
            },
        });
    }
    /**
     * @returns any Available phone numbers for provisioning
     * @throws ApiError
     */
    public phoneProvisioningControllerGetAvailableNumbers({
        orgId,
        areaCode,
        contains,
        limit,
    }: {
        /**
         * Organization ID
         */
        orgId: string,
        areaCode: string,
        contains: string,
        limit: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/orgs/{orgId}/channels/phone/available',
            path: {
                'orgId': orgId,
            },
            query: {
                'areaCode': areaCode,
                'contains': contains,
                'limit': limit,
            },
        });
    }
    /**
     * @returns any Provision a new phone number
     * @throws ApiError
     */
    public phoneProvisioningControllerProvisionNumber({
        orgId,
    }: {
        /**
         * Organization ID
         */
        orgId: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/orgs/{orgId}/channels/phone/provision',
            path: {
                'orgId': orgId,
            },
        });
    }
    /**
     * @returns any Provision multiple phone numbers
     * @throws ApiError
     */
    public phoneProvisioningControllerBulkProvision({
        orgId,
    }: {
        /**
         * Organization ID
         */
        orgId: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/orgs/{orgId}/channels/phone/bulk-provision',
            path: {
                'orgId': orgId,
            },
        });
    }
    /**
     * @returns any Connect existing phone number with BYO credentials
     * @throws ApiError
     */
    public phoneProvisioningControllerConnectNumber({
        orgId,
    }: {
        /**
         * Organization ID
         */
        orgId: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/orgs/{orgId}/channels/phone/connect',
            path: {
                'orgId': orgId,
            },
        });
    }
}
