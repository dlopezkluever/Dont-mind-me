/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ReviewDto = {
    /**
     * Review ID
     */
    id: string;
    /**
     * Organization ID
     */
    organizationId: string;
    /**
     * Contact ID if linked to a contact
     */
    contactId?: string;
    /**
     * Review source platform
     */
    source: 'google' | 'yelp' | 'facebook' | 'trustpilot';
    /**
     * Star rating (1-5)
     */
    stars: number;
    /**
     * Review message
     */
    message?: string;
    /**
     * Business reply to the review
     */
    reply?: string;
    /**
     * External platform review ID
     */
    externalId: string;
    /**
     * Reviewer name
     */
    reviewerName?: string;
    /**
     * Review creation date
     */
    createdAt: string;
    /**
     * Last update date
     */
    updatedAt: string;
};

