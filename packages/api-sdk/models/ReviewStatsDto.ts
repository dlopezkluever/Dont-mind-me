/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ReviewStatsDto = {
    /**
     * Average star rating
     */
    averageRating: number;
    /**
     * Total number of reviews
     */
    totalReviews: number;
    /**
     * Reviews by star rating
     */
    ratingDistribution: Record<string, any>;
    /**
     * Response rate percentage
     */
    responseRate: number;
    /**
     * Average response time in hours
     */
    averageResponseTime?: number;
};

