import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsPhoneNumber, IsString, MaxLength } from 'class-validator';

export class CreateContactDto {
	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	@MaxLength(200)
	name?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsPhoneNumber()
	phone?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsEmail()
	email?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	@MaxLength(200)
	socialHandle?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	@MaxLength(1000)
	notes?: string;
} 