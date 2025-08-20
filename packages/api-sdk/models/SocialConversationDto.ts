/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SocialConversationDto = {
    /**
     * Conversation ID
     */
    id: string;
    /**
     * Platform conversation ID
     */
    platformConversationId: string;
    /**
     * Social platform
     */
    platform: 'facebook' | 'instagram';
    /**
     * Participant information
     */
    participant: Record<string, any>;
    /**
     * Last message preview
     */
    lastMessage: Record<string, any>;
    /**
     * Unread count
     */
    unreadCount: number;
    /**
     * Conversation status
     */
    status: 'active' | 'archived';
    /**
     * Created date
     */
    createdAt: string;
    /**
     * Updated date
     */
    updatedAt: string;
};

