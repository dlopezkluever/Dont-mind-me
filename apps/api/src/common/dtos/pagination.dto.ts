import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CursorPaginationQueryDto {
  @ApiPropertyOptional({ default: 50, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 50;

	@ApiPropertyOptional({ description: 'Opaque cursor from previous response' })
	@IsOptional()
	@IsString()
	cursor?: string;
}

export class CursorPageResponse<T> {
	@ApiPropertyOptional({ description: 'Cursor to fetch the next page', nullable: true })
	nextCursor?: string | null;

	items!: T[];
} 