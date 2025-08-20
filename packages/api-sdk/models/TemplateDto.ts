/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TemplateDto = {
    /**
     * Template ID
     */
    id: string;
    /**
     * Organization ID
     */
    organizationId: string;
    /**
     * Template name
     */
    name: string;
    /**
     * Template category
     */
    category: 'greeting' | 'response' | 'followup' | 'closing' | 'custom';
    /**
     * Template content with variables
     */
    content: string;
    /**
     * Available variables
     */
    variables: Array<string>;
    /**
     * Tags for organization
     */
    tags: Array<string>;
    /**
     * Channel applicability
     */
    channels: Array<string>;
    /**
     * Usage count
     */
    usageCount: number;
    /**
     * Last used date
     */
    lastUsedAt?: string;
    /**
     * Is active
     */
    isActive: boolean;
    /**
     * Created by user ID
     */
    createdBy?: string;
    /**
     * Created date
     */
    createdAt: string;
    /**
     * Updated date
     */
    updatedAt: string;
};

