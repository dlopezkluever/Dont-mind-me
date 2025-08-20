/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CallSummaryDto = {
    /**
     * Brief summary of the call
     */
    summary: string;
    /**
     * Key points discussed
     */
    keyPoints: Array<string>;
    /**
     * Action items identified
     */
    actionItems: Array<string>;
    /**
     * Customer concerns
     */
    concerns: Array<string>;
    /**
     * Suggested follow-up actions
     */
    followUpSuggestions: Array<string>;
    /**
     * Call outcome
     */
    outcome: 'resolved' | 'pending' | 'escalated' | 'no-action';
};

