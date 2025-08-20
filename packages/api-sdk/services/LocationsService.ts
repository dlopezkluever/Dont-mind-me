/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateLocationDto } from '../models/CreateLocationDto';
import type { UpdateLocationDto } from '../models/UpdateLocationDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class LocationsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any List locations
     * @throws ApiError
     */
    public locationsControllerList({
        orgId,
    }: {
        orgId: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/orgs/{orgId}/locations',
            path: {
                'orgId': orgId,
            },
        });
    }
    /**
     * @returns any Create location
     * @throws ApiError
     */
    public locationsControllerCreate({
        orgId,
        requestBody,
    }: {
        orgId: string,
        requestBody: CreateLocationDto,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/orgs/{orgId}/locations',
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
    public locationsControllerUpdate({
        orgId,
        id,
        requestBody,
    }: {
        orgId: string,
        id: string,
        requestBody: UpdateLocationDto,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/v1/orgs/{orgId}/locations/{id}',
            path: {
                'orgId': orgId,
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns any
     * @throws ApiError
     */
    public locationsControllerRemove({
        orgId,
        id,
    }: {
        orgId: string,
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/orgs/{orgId}/locations/{id}',
            path: {
                'orgId': orgId,
                'id': id,
            },
        });
    }
}
