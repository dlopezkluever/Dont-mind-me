/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { WidgetResponseDto } from './WidgetResponseDto';
export type WidgetSessionDto = {
    /**
     * Session ID
     */
    sessionId: string;
    /**
     * Widget configuration
     */
    config: Record<string, any>;
    /**
     * Session status
     */
    status: 'active' | 'idle' | 'closed';
    /**
     * Unread message count
     */
    unreadCount: number;
    /**
     * Recent messages
     */
    recentMessages: Array<WidgetResponseDto>;
    /**
     * Business online status
     */
    isOnline: boolean;
    /**
     * Assigned agent
     */
    assignedAgent?: Record<string, any>;
};

