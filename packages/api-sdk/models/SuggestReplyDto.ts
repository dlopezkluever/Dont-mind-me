/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SuggestReplyDto = {
    /**
     * Original message to reply to
     */
    message: string;
    /**
     * Conversation context
     */
    context?: string;
    /**
     * Tone of the reply
     */
    tone?: 'professional' | 'friendly' | 'casual' | 'formal';
    /**
     * Contact information
     */
    contactInfo?: Record<string, any>;
};

