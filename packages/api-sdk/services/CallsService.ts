/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CallDetailDto } from '../models/CallDetailDto';
import type { CallListItemDto } from '../models/CallListItemDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class CallsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any Claim a call
     * @throws ApiError
     */
    public callsControllerClaim({
        sid,
    }: {
        sid: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/calls/{sid}/claim',
            path: {
                'sid': sid,
            },
        });
    }
    /**
     * @returns any Answer a call
     * @throws ApiError
     */
    public callsControllerAnswer({
        sid,
    }: {
        sid: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/calls/{sid}/answer',
            path: {
                'sid': sid,
            },
        });
    }
    /**
     * @returns any Release a claim
     * @throws ApiError
     */
    public callsControllerRelease({
        sid,
    }: {
        sid: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/calls/{sid}/release',
            path: {
                'sid': sid,
            },
        });
    }
    /**
     * @returns CallListItemDto
     * @throws ApiError
     */
    public callsBrowseControllerList({
        limit = 50,
        cursor,
    }: {
        limit?: number,
        /**
         * Opaque cursor from previous response
         */
        cursor?: string,
    }): CancelablePromise<Array<CallListItemDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/calls',
            query: {
                'limit': limit,
                'cursor': cursor,
            },
        });
    }
    /**
     * @returns CallDetailDto
     * @throws ApiError
     */
    public callsBrowseControllerGetById({
        id,
    }: {
        id: string,
    }): CancelablePromise<CallDetailDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/calls/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * @returns any Pre-signed URL for call recording
     * @throws ApiError
     */
    public callsBrowseControllerGetRecordingUrl({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/calls/{id}/recording-url',
            path: {
                'id': id,
            },
        });
    }
    /**
     * @returns any Pre-signed URL for voicemail linked to call
     * @throws ApiError
     */
    public callsBrowseControllerGetVoicemailUrl({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/calls/{id}/voicemail-url',
            path: {
                'id': id,
            },
        });
    }
}
