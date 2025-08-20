/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type MessageDto = {
    id: string;
    source: string;
    direction: 'INBOUND' | 'OUTBOUND';
    contactId: string;
    text?: Record<string, any>;
    /**
     * Raw provider metadata
     */
    metadata?: Record<string, any>;
    createdAt: string;
};

