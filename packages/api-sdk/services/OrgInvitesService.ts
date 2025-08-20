/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateInviteDto } from '../models/CreateInviteDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class OrgInvitesService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any
     * @throws ApiError
     */
    public orgInvitesControllerList({
        orgId,
    }: {
        orgId: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/orgs/{orgId}/invites',
            path: {
                'orgId': orgId,
            },
        });
    }
    /**
     * @returns any
     * @throws ApiError
     */
    public orgInvitesControllerCreate({
        orgId,
        requestBody,
    }: {
        orgId: string,
        requestBody: CreateInviteDto,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/orgs/{orgId}/invites',
            path: {
                'orgId': orgId,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns any
     * @throws ApiError
     */
    public orgInvitesControllerCancel({
        orgId,
        id,
    }: {
        orgId: string,
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/orgs/{orgId}/invites/{id}',
            path: {
                'orgId': orgId,
                'id': id,
            },
        });
    }
}
