/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CallDetailDto = {
    id: string;
    contactId?: string;
    contactName?: Record<string, any>;
    phone?: Record<string, any>;
    direction: 'INBOUND' | 'OUTBOUND';
    status: 'COMPLETED' | 'MISSED' | 'NO_ANSWER' | 'FAILED' | 'CANCELED' | 'RINGING' | 'IN_PROGRESS';
    /**
     * ISO timestamp
     */
    startedAt: string;
    /**
     * ISO timestamp
     */
    endedAt?: string;
    durationSeconds?: number;
    hasRecording?: boolean;
    hasVoicemail?: boolean;
    transcription?: Record<string, any>;
    recordingSid?: string;
    voicemailSid?: string;
};

