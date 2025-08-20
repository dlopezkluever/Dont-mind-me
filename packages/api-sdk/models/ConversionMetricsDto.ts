/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ConversionMetricsDto = {
    /**
     * Total leads captured
     */
    totalLeads: number;
    /**
     * Leads converted to customers
     */
    convertedLeads: number;
    /**
     * Conversion rate percentage
     */
    conversionRate: number;
    /**
     * Average time to conversion in hours
     */
    avgTimeToConversion: number;
    /**
     * Conversion by source
     */
    bySource: Record<string, any>;
    /**
     * Top conversion paths
     */
    topPaths: Array<Record<string, any>>;
    /**
     * Lost opportunities
     */
    lostOpportunities: Record<string, any>;
};

