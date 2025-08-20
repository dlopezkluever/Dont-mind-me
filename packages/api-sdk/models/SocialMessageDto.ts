/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SocialMessageDto = {
    /**
     * Message ID
     */
    id: string;
    /**
     * Platform message ID
     */
    platformMessageId: string;
    /**
     * Conversation ID
     */
    conversationId: string;
    /**
     * Message text
     */
    text: string;
    /**
     * Sender information
     */
    sender: Record<string, any>;
    /**
     * Attachments
     */
    attachments?: Array<string>;
    /**
     * Message timestamp
     */
    timestamp: string;
    /**
     * Read status
     */
    isRead: boolean;
    /**
     * Delivery status
     */
    status: 'sent' | 'delivered' | 'read' | 'failed';
};

