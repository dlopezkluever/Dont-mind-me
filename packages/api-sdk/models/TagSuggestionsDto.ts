/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TagSuggestionsDto = {
    /**
     * Suggested tags
     */
    tags: Array<string>;
    /**
     * Category classifications
     */
    categories: Record<string, any>;
    /**
     * Priority level
     */
    priority: 'low' | 'medium' | 'high';
    /**
     * Department routing suggestion
     */
    department?: string;
};

