/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SocialWebhookDto = {
    /**
     * Webhook verification token
     */
    'hub.verify_token': string;
    /**
     * Webhook challenge for verification
     */
    'hub.challenge': string;
    /**
     * Webhook mode
     */
    'hub.mode': string;
    /**
     * Webhook entries
     */
    entry: Array<string>;
    /**
     * Object type
     */
    object: string;
};

