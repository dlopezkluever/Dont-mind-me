/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CreateWidgetConfigDto = {
    /**
     * Widget title
     */
    title?: string;
    /**
     * Welcome message
     */
    welcomeMessage?: string;
    /**
     * Primary color
     */
    primaryColor?: string;
    /**
     * Widget position
     */
    position?: 'bottom-right' | 'bottom-left';
    /**
     * Allowed domains for embedding
     */
    allowedDomains: Array<string>;
    /**
     * Enable AI assistant
     */
    enableAI?: boolean;
};

