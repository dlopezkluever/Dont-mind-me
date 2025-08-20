/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SetTwilioSecretsDto } from '../models/SetTwilioSecretsDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class OrgSecretsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any Stores or updates Twilio secrets for the organization
     * @throws ApiError
     */
    public orgSecretsControllerSetTwilioSecrets({
        orgId,
        requestBody,
    }: {
        orgId: string,
        requestBody: SetTwilioSecretsDto,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/orgs/{orgId}/secrets/twilio',
            path: {
                'orgId': orgId,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
