/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { VoicemailDto } from '../models/VoicemailDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class VoicemailsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns VoicemailDto
     * @throws ApiError
     */
    public voicemailsControllerList({
        contactId,
        limit = 50,
        cursor,
    }: {
        contactId: string,
        limit?: number,
        /**
         * Opaque cursor from previous response
         */
        cursor?: string,
    }): CancelablePromise<Array<VoicemailDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/voicemails',
            query: {
                'limit': limit,
                'cursor': cursor,
                'contactId': contactId,
            },
        });
    }
    /**
     * @returns any Pre-signed media URL for voicemail
     * @throws ApiError
     */
    public voicemailsControllerGetMediaUrl({
        id,
    }: {
        /**
         * Voicemail ID
         */
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/voicemails/{id}/media-url',
            path: {
                'id': id,
            },
        });
    }
    /**
     * @returns VoicemailDto
     * @throws ApiError
     */
    public voicemailsControllerGetById({
        id,
    }: {
        /**
         * Voicemail ID
         */
        id: string,
    }): CancelablePromise<VoicemailDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/voicemails/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * @returns VoicemailDto
     * @throws ApiError
     */
    public voicemailsControllerMarkListened({
        id,
    }: {
        /**
         * Voicemail ID
         */
        id: string,
    }): CancelablePromise<VoicemailDto> {
        return this.httpRequest.request({
            method: 'PUT',
            url: '/v1/voicemails/{id}/mark-listened',
            path: {
                'id': id,
            },
        });
    }
}
