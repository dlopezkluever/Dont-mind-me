import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CursorPaginationQueryDto, CursorPageResponse } from '../../common/dtos/pagination.dto';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { OrgAccessGuard } from '../../common/guards/org-access.guard';
import { OrgId } from '../../common/decorators/org-id.decorator';
import { MessageDto } from './dto/message.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { PrismaService } from '../../common/providers/prisma.service';
import type { Message as PrismaMessage } from '@prisma/client';

@ApiTags('Messages')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('messages')
export class MessagesController {
	constructor(private readonly prisma: PrismaService) {}

	@Get()
	@ApiOkResponse({ type: MessageDto, isArray: true })
	async list(
		@OrgId() orgId: string | undefined, 
		@Query() q: CursorPaginationQueryDto
	): Promise<CursorPageResponse<MessageDto>> {
		// OrgAccessGuard ensures orgId is always valid
		if (!orgId) {
			throw new Error('Organization ID is required');
		}
		
		const limit = q.limit ?? 50;
		
		// Build where clause with cursor-based pagination
		const where: any = { organizationId: orgId };
		if (q.cursor) {
			// Decode cursor (base64 encoded timestamp)
			try {
				const cursorDate = new Date(Buffer.from(q.cursor, 'base64').toString());
				where.createdAt = { lt: cursorDate };
			} catch (error) {
				// Invalid cursor, ignore it
			}
		}

		const items = await this.prisma.message.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			take: limit + 1, // Take one extra to determine if there's a next page
		});

		// Generate next cursor if there are more items
		const hasNextPage = items.length > limit;
		const messages = hasNextPage ? items.slice(0, -1) : items;
		const nextCursor = hasNextPage && messages.length > 0 
			? Buffer.from(messages[messages.length - 1].createdAt.toISOString()).toString('base64')
			: null;

		return {
			nextCursor,
			items: messages.map((m: PrismaMessage) => ({
				id: m.id,
				source: m.source,
				direction: m.direction as 'INBOUND' | 'OUTBOUND',
				contactId: m.contactId,
				text: m.text ?? null,
				metadata: m.metadata as any,
				createdAt: m.createdAt.toISOString(),
			})),
		};
	}

	@Post()
	@ApiOkResponse({ type: MessageDto })
	async send(@OrgId() orgId: string | undefined, @Body() body: SendMessageDto): Promise<MessageDto> {
		// OrgAccessGuard ensures orgId is always valid
		if (!orgId) {
			throw new Error('Organization ID is required');
		}
		
		// TODO: Implement actual message sending via Twilio
		// For now, create a placeholder message in the database
		const message = await this.prisma.message.create({
			data: {
				organizationId: orgId,
				contactId: body.contactId,
				source: 'SMS',
				direction: 'OUTBOUND',
				text: body.text,
				metadata: {},
			},
		});

		return {
			id: message.id,
			source: message.source,
			direction: message.direction as 'INBOUND' | 'OUTBOUND',
			contactId: message.contactId,
			text: message.text,
			metadata: message.metadata as any,
			createdAt: message.createdAt.toISOString(),
		};
	}
} 