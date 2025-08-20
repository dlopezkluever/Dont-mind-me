/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ReviewRequestDto = {
    /**
     * Contact ID to send review request to
     */
    contactId: string;
    /**
     * Platform to request review on
     */
    platform: 'google' | 'yelp' | 'facebook';
    /**
     * Custom message to include
     */
    customMessage?: string;
    /**
     * Delay in minutes before sending
     */
    delayMinutes?: number;
};

