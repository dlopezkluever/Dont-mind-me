/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class MediaService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any Pre-signed URL for a recording
     * @throws ApiError
     */
    public mediaControllerGetRecordingUrl({
        recordingSid,
    }: {
        recordingSid: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/media/recordings/{recordingSid}/url',
            path: {
                'recordingSid': recordingSid,
            },
        });
    }
    /**
     * @returns any Pre-signed URL for a voicemail
     * @throws ApiError
     */
    public mediaControllerGetVoicemailUrl({
        voicemailSid,
    }: {
        voicemailSid: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/media/voicemails/{voicemailSid}/url',
            path: {
                'voicemailSid': voicemailSid,
            },
        });
    }
}
