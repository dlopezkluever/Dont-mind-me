/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TemplateResponseDto = {
    /**
     * Processed template content
     */
    content: string;
    /**
     * Original template ID
     */
    templateId: string;
    /**
     * Variables that were substituted
     */
    substitutedVariables: Record<string, any>;
    /**
     * Missing variables that need values
     */
    missingVariables: Array<string>;
};

