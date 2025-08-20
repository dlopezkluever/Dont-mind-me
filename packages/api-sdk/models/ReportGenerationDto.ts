/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ReportGenerationDto = {
    /**
     * Report type
     */
    type: 'daily' | 'weekly' | 'monthly' | 'custom';
    /**
     * Date range for custom reports
     */
    dateRange?: Record<string, any>;
    /**
     * Sections to include
     */
    sections: Array<string>;
    /**
     * Export format
     */
    format: 'pdf' | 'excel' | 'csv' | 'json';
    /**
     * Email address to send report
     */
    emailTo?: string;
};

