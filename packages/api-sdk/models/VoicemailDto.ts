/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type VoicemailDto = {
    /**
     * Unique voicemail identifier
     */
    id: string;
    /**
     * Related call ID
     */
    callId?: Record<string, any> | null;
    /**
     * Related contact ID
     */
    contactId?: Record<string, any> | null;
    /**
     * Related channel ID
     */
    channelId?: Record<string, any> | null;
    /**
     * Pre-signed S3 URL for the recording
     */
    recordingUrl: string;
    /**
     * Transcription of the voicemail
     */
    transcription?: Record<string, any> | null;
    /**
     * Duration in seconds
     */
    durationSec?: Record<string, any> | null;
    /**
     * Whether the voicemail has been listened to
     */
    isListened: boolean;
    /**
     * ISO timestamp when the voicemail was created
     */
    createdAt: string;
};

