import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VoicemailDto {
	@ApiProperty({ description: 'Unique voicemail identifier' })
	id!: string;

	@ApiPropertyOptional({ description: 'Related call ID', nullable: true })
	callId!: string | null;

	@ApiPropertyOptional({ description: 'Related contact ID', nullable: true })
	contactId!: string | null;

	@ApiPropertyOptional({ description: 'Related channel ID', nullable: true })
	channelId!: string | null;

	@ApiProperty({ description: 'Pre-signed S3 URL for the recording' })
	recordingUrl!: string;

	@ApiPropertyOptional({ description: 'Transcription of the voicemail', nullable: true })
	transcription!: string | null;

	@ApiPropertyOptional({ description: 'Duration in seconds', nullable: true })
	durationSec!: number | null;

	@ApiProperty({ description: 'Whether the voicemail has been listened to' })
	isListened!: boolean

	@ApiProperty({ description: 'ISO timestamp when the voicemail was created' })
	createdAt!: string;
} 