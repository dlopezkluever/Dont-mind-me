/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SendSocialMessageDto = {
    /**
     * Conversation ID to send message to
     */
    conversationId: string;
    /**
     * Message text
     */
    text: string;
    /**
     * Attachments to include
     */
    attachments?: Array<string>;
};

