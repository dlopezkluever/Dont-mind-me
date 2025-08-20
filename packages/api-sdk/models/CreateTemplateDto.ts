/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CreateTemplateDto = {
    /**
     * Template name
     */
    name: string;
    /**
     * Template category
     */
    category: 'greeting' | 'response' | 'followup' | 'closing' | 'custom';
    /**
     * Template content with variables (e.g., {{name}}, {{date}})
     */
    content: string;
    /**
     * Tags for organization
     */
    tags?: Array<string>;
    /**
     * Channel applicability
     */
    channels?: Array<string>;
};

