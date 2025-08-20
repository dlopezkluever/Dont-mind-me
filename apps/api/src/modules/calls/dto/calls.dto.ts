import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type CallDirection = 'INBOUND' | 'OUTBOUND';
export type CallStatus = 'COMPLETED' | 'MISSED' | 'NO_ANSWER' | 'FAILED' | 'CANCELED' | 'RINGING' | 'IN_PROGRESS';

export class CallListItemDto {
  @ApiProperty()
  id!: string;

  @ApiPropertyOptional()
  contactId?: string;

  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  contactName?: Record<string, any>;

  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  phone?: Record<string, any>;

  @ApiProperty({ enum: ['INBOUND', 'OUTBOUND'] })
  direction!: CallDirection;

  @ApiProperty({ enum: ['COMPLETED', 'MISSED', 'NO_ANSWER', 'FAILED', 'CANCELED', 'RINGING', 'IN_PROGRESS'] })
  status!: CallStatus;

  @ApiProperty({ description: 'ISO timestamp' })
  startedAt!: string;

  @ApiPropertyOptional({ description: 'ISO timestamp' })
  endedAt?: string;

  @ApiPropertyOptional()
  durationSeconds?: number

  @ApiPropertyOptional()
  hasRecording?: boolean

  @ApiPropertyOptional()
  hasVoicemail?: boolean
}

export class CallDetailDto extends CallListItemDto {
  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  transcription?: Record<string, any>;

  @ApiPropertyOptional()
  recordingSid?: string;

  @ApiPropertyOptional()
  voicemailSid?: string;
}

