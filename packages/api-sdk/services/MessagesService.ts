/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MessageDto } from '../models/MessageDto';
import type { SendMessageDto } from '../models/SendMessageDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class MessagesService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns MessageDto
     * @throws ApiError
     */
    public messagesControllerList({
        limit = 50,
        cursor,
    }: {
        limit?: number,
        /**
         * Opaque cursor from previous response
         */
        cursor?: string,
    }): CancelablePromise<Array<MessageDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/messages',
            query: {
                'limit': limit,
                'cursor': cursor,
            },
        });
    }
    /**
     * @returns MessageDto
     * @throws ApiError
     */
    public messagesControllerSend({
        requestBody,
    }: {
        requestBody: SendMessageDto,
    }): CancelablePromise<MessageDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/messages',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
