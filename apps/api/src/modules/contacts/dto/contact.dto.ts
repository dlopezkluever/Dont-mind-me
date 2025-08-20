import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ContactDto {
	@ApiProperty()
	id!: string;

	@ApiPropertyOptional()
	name?: string | null;

	@ApiPropertyOptional()
	phone?: string | null;

	@ApiPropertyOptional()
	email?: string | null;

	@ApiPropertyOptional({ description: 'Social media handle' })
	socialHandle?: string | null;

	@ApiPropertyOptional()
	notes?: string | null;

	@ApiProperty()
	createdAt!: string;
} 