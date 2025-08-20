/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type AutoTagDto = {
    /**
     * Content to analyze for tags
     */
    content: string;
    /**
     * Type of content
     */
    contentType?: 'message' | 'call' | 'review';
    /**
     * Existing tags to consider
     */
    existingTags?: Array<string>;
};

