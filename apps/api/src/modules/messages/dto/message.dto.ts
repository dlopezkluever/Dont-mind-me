import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MessageDto {
	@ApiProperty()
	id!: string;

	@ApiProperty()
	source!: string;

	@ApiProperty({ enum: ['INBOUND', 'OUTBOUND'] })
	direction!: 'INBOUND' | 'OUTBOUND';

	@ApiProperty()
	contactId!: string;

	@ApiPropertyOptional()
	text?: string | null;

	@ApiPropertyOptional({ description: 'Raw provider metadata' })
	metadata?: Record<string, any> | null;

	@ApiProperty()
	createdAt!: string;
} 