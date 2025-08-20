/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ConnectSocialAccountDto = {
    /**
     * Social platform to connect
     */
    platform: 'facebook' | 'instagram';
    /**
     * OAuth access token from platform
     */
    accessToken: string;
    /**
     * Page/Account ID to connect
     */
    pageId?: string;
    /**
     * Redirect URL for OAuth flow
     */
    redirectUrl?: string;
};

