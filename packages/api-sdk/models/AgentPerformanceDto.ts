/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type AgentPerformanceDto = {
    /**
     * Agent ID
     */
    agentId: string;
    /**
     * Agent name
     */
    agentName: string;
    /**
     * Total interactions handled
     */
    totalInteractions: number;
    /**
     * Average response time (seconds)
     */
    avgResponseTime: number;
    /**
     * Average handle time (seconds)
     */
    avgHandleTime: number;
    /**
     * Customer satisfaction score
     */
    satisfactionScore: number;
    /**
     * First contact resolution rate
     */
    firstContactResolution: number;
    /**
     * Active time (hours)
     */
    activeTime: number;
    /**
     * Performance trend
     */
    trend: 'improving' | 'stable' | 'declining';
};

