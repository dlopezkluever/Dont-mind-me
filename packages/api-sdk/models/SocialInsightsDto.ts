/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SocialInsightsDto = {
    /**
     * Total conversations
     */
    totalConversations: number;
    /**
     * Active conversations
     */
    activeConversations: number;
    /**
     * Messages sent
     */
    messagesSent: number;
    /**
     * Messages received
     */
    messagesReceived: number;
    /**
     * Average response time (minutes)
     */
    avgResponseTime: number;
    /**
     * Platform breakdown
     */
    platformBreakdown: Record<string, any>;
    /**
     * Daily message volume
     */
    dailyVolume: Array<Record<string, any>>;
    /**
     * Top conversation topics
     */
    topTopics: Array<string>;
};

