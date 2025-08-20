/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class OrganizationsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any Create an organization and add the current user as owner
     * @throws ApiError
     */
    public organizationsControllerCreate({
        requestBody,
    }: {
        requestBody: any,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/orgs',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns any Update member role in organization
     * @throws ApiError
     */
    public organizationsControllerUpdateMemberRole({
        orgId,
        userId,
        requestBody,
    }: {
        /**
         * Organization ID
         */
        orgId: string,
        /**
         * User ID
         */
        userId: string,
        requestBody: {
            /**
             * New role for the user
             */
            role: 'owner' | 'admin' | 'member';
        },
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/v1/orgs/{orgId}/members/{userId}',
            path: {
                'orgId': orgId,
                'userId': userId,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns any Transfer organization ownership to another member
     * @throws ApiError
     */
    public organizationsControllerTransferOwnership({
        orgId,
        requestBody,
    }: {
        /**
         * Organization ID
         */
        orgId: string,
        requestBody: {
            /**
             * User ID of the new owner
             */
            newOwnerId: string;
        },
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/orgs/{orgId}/transfer-ownership',
            path: {
                'orgId': orgId,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns any Update organization details
     * @throws ApiError
     */
    public organizationsControllerUpdateOrganization({
        orgId,
        requestBody,
    }: {
        /**
         * Organization ID
         */
        orgId: string,
        requestBody: {
            /**
             * Organization name
             */
            name?: string;
            /**
             * Organization status
             */
            status?: 'active' | 'inactive';
            /**
             * Industry
             */
            industry?: string;
            /**
             * Business type
             */
            businessType?: string;
            /**
             * Description
             */
            description?: string;
            /**
             * Website URL
             */
            website?: string;
        },
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/v1/orgs/{orgId}',
            path: {
                'orgId': orgId,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
