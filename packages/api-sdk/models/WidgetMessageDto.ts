/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type WidgetMessageDto = {
    /**
     * Message text
     */
    message: string;
    /**
     * Session ID
     */
    sessionId: string;
    /**
     * Visitor information
     */
    visitor?: Record<string, any>;
    /**
     * Page URL where message was sent from
     */
    pageUrl: string;
    /**
     * Referrer URL
     */
    referrer?: string;
    /**
     * File attachments
     */
    attachments?: Array<string>;
};

