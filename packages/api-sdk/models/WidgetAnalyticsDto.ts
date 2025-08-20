/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type WidgetAnalyticsDto = {
    /**
     * Total conversations
     */
    totalConversations: number;
    /**
     * Active conversations
     */
    activeConversations: number;
    /**
     * Average response time (seconds)
     */
    avgResponseTime: number;
    /**
     * Average conversation duration (seconds)
     */
    avgConversationDuration: number;
    /**
     * Messages per conversation
     */
    avgMessagesPerConversation: number;
    /**
     * Visitor to lead conversion rate
     */
    conversionRate: number;
    /**
     * Top pages where widget is used
     */
    topPages: Array<Record<string, any>>;
    /**
     * Hourly activity
     */
    hourlyActivity: Array<number>;
};

