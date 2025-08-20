/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ContactDto } from '../models/ContactDto';
import type { CreateContactDto } from '../models/CreateContactDto';
import type { UpdateContactDto } from '../models/UpdateContactDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class ContactsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns ContactDto
     * @throws ApiError
     */
    public contactsControllerList({
        limit = 50,
        cursor,
    }: {
        limit?: number,
        /**
         * Opaque cursor from previous response
         */
        cursor?: string,
    }): CancelablePromise<Array<ContactDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/contacts',
            query: {
                'limit': limit,
                'cursor': cursor,
            },
        });
    }
    /**
     * @returns ContactDto
     * @throws ApiError
     */
    public contactsControllerCreate({
        requestBody,
    }: {
        requestBody: CreateContactDto,
    }): CancelablePromise<ContactDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/contacts',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns ContactDto
     * @throws ApiError
     */
    public contactsControllerUpdate({
        id,
        requestBody,
    }: {
        id: string,
        requestBody: UpdateContactDto,
    }): CancelablePromise<ContactDto> {
        return this.httpRequest.request({
            method: 'PUT',
            url: '/v1/contacts/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
