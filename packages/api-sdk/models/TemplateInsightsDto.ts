/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TemplateCategoryDto } from './TemplateCategoryDto';
export type TemplateInsightsDto = {
    /**
     * Total templates
     */
    totalTemplates: number;
    /**
     * Active templates
     */
    activeTemplates: number;
    /**
     * Templates by category
     */
    byCategory: Array<TemplateCategoryDto>;
    /**
     * Most used templates
     */
    mostUsed: Array<Record<string, any>>;
    /**
     * Least used templates
     */
    leastUsed: Array<Record<string, any>>;
    /**
     * Average response time when using templates (seconds)
     */
    avgResponseTimeWithTemplates: number;
    /**
     * Average response time without templates (seconds)
     */
    avgResponseTimeWithoutTemplates: number;
};

