/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CreateLocationDto = {
    /**
     * Location name
     */
    name: string;
    /**
     * Mark as primary location
     */
    isPrimary?: boolean;
    /**
     * Phone number in E.164 format
     */
    phoneNumber?: string;
    /**
     * Street address line 1
     */
    addressLine1: string;
    /**
     * Street address line 2
     */
    addressLine2?: string;
    /**
     * City
     */
    city: string;
    /**
     * State code
     */
    state: string;
    /**
     * Postal code
     */
    postalCode: string;
    /**
     * Country code
     */
    country?: string;
};

