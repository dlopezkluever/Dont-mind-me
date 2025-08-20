/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SocialAccountDto = {
    /**
     * Account ID
     */
    id: string;
    /**
     * Organization ID
     */
    organizationId: string;
    /**
     * Social platform
     */
    platform: 'facebook' | 'instagram' | 'twitter';
    /**
     * Account/Page ID on the platform
     */
    platformAccountId: string;
    /**
     * Account/Page name
     */
    name: string;
    /**
     * Profile picture URL
     */
    profilePicture?: string;
    /**
     * Connection status
     */
    status: 'connected' | 'disconnected' | 'error';
    /**
     * Permissions granted
     */
    permissions: Array<string>;
    /**
     * Connected date
     */
    connectedAt: string;
    /**
     * Last sync date
     */
    lastSyncAt?: string;
};

