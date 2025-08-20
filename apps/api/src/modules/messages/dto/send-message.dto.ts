import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

export class SendMessageDto {
	@ApiProperty()
	@IsString()
	contactId!: string;

	@ApiProperty()
	@IsString()
	@MaxLength(1600)
	text!: string;
} 