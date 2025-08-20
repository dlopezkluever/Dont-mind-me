/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ResponseTimeMetricsDto = {
    /**
     * Average response time in seconds
     */
    averageResponseTime: number;
    /**
     * Median response time in seconds
     */
    medianResponseTime: number;
    /**
     * Fastest response time in seconds
     */
    minResponseTime: number;
    /**
     * Slowest response time in seconds
     */
    maxResponseTime: number;
    /**
     * Percentage of messages responded to within 5 minutes
     */
    within5Minutes: number;
    /**
     * Percentage of messages responded to within 1 hour
     */
    within1Hour: number;
    /**
     * Total messages analyzed
     */
    totalMessages: number;
    /**
     * Response time by hour of day
     */
    byHourOfDay: Array<number>;
    /**
     * Response time by day of week
     */
    byDayOfWeek: Record<string, any>;
};

