/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SentimentAnalysisDto = {
    /**
     * Overall sentiment
     */
    sentiment: 'positive' | 'neutral' | 'negative';
    /**
     * Sentiment score (-1 to 1)
     */
    score: number;
    /**
     * Detected emotions
     */
    emotions: Array<string>;
    /**
     * Key topics identified
     */
    topics: Array<string>;
    /**
     * Urgency level
     */
    urgency: 'low' | 'medium' | 'high';
    /**
     * Customer satisfaction indicator (0-10)
     */
    satisfaction?: number;
};

