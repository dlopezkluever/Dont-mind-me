/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type WidgetResponseDto = {
    /**
     * Response message ID
     */
    messageId: string;
    /**
     * Response text
     */
    message: string;
    /**
     * Message timestamp
     */
    timestamp: string;
    /**
     * Sender information
     */
    sender: Record<string, any>;
    /**
     * Quick reply options
     */
    quickReplies?: Array<string>;
    /**
     * Attachments
     */
    attachments?: Array<string>;
};

