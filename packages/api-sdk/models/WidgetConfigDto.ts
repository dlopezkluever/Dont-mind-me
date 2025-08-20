/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type WidgetConfigDto = {
    /**
     * Widget ID
     */
    id: string;
    /**
     * Organization ID
     */
    organizationId: string;
    /**
     * Widget title
     */
    title: string;
    /**
     * Welcome message
     */
    welcomeMessage: string;
    /**
     * Placeholder text for input
     */
    placeholder: string;
    /**
     * Primary color
     */
    primaryColor: string;
    /**
     * Widget position
     */
    position: 'bottom-right' | 'bottom-left';
    /**
     * Auto-open after seconds (0 to disable)
     */
    autoOpenDelay: number;
    /**
     * Show agent avatars
     */
    showAvatars: boolean;
    /**
     * Enable file uploads
     */
    enableFileUpload: boolean;
    /**
     * Business hours display
     */
    businessHours?: Record<string, any>;
    /**
     * Offline message
     */
    offlineMessage: string;
    /**
     * Enable AI assistant
     */
    enableAI: boolean;
    /**
     * Custom CSS
     */
    customCSS?: string;
    /**
     * Widget API key
     */
    apiKey: string;
    /**
     * Allowed domains for embedding
     */
    allowedDomains: Array<string>;
    /**
     * Created date
     */
    createdAt: string;
    /**
     * Updated date
     */
    updatedAt: string;
};

