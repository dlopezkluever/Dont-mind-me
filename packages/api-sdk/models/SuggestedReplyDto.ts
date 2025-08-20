/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SuggestedReplyDto = {
    /**
     * Suggested reply text
     */
    suggestion: string;
    /**
     * Alternative suggestions
     */
    alternatives: Array<string>;
    /**
     * Confidence score (0-1)
     */
    confidence: number;
};

