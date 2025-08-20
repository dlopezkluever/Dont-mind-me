import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CursorPaginationQueryDto, CursorPageResponse } from '../../common/dtos/pagination.dto';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { OrgAccessGuard } from '../../common/guards/org-access.guard';import { OrgId } from '../../common/decorators/org-id.decorator';
import { ContactDto } from './dto/contact.dto';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { PrismaService } from '../../common/providers/prisma.service';
import type { Contact as PrismaContact } from '@prisma/client';

@ApiTags('Contacts')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('contacts')
export class ContactsController {
	constructor(private readonly prisma: PrismaService) {}

	@Get()
	@ApiOkResponse({ type: ContactDto, isArray: true })
	async list(
		@OrgId() orgId: string | undefined,
		@Query() q: CursorPaginationQueryDto
	): Promise<CursorPageResponse<ContactDto>> {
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

		const items = await this.prisma.contact.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			take: limit + 1, // Take one extra to determine if there's a next page
		});

		// Generate next cursor if there are more items
		const hasNextPage = items.length > limit;
		const contacts = hasNextPage ? items.slice(0, -1) : items;
		const nextCursor = hasNextPage && contacts.length > 0 
			? Buffer.from(contacts[contacts.length - 1].createdAt.toISOString()).toString('base64')
			: null;

		return {
			nextCursor,
			items: contacts.map((c: PrismaContact) => ({
				id: c.id,
				name: c.name ?? null,
				phone: c.phone ?? null,
				email: c.email ?? null,
				socialHandle: c.socialHandle ?? null,
				notes: c.notes ?? null,
				createdAt: c.createdAt.toISOString(),
			})),
		};
	}

	@Post()
	@ApiOkResponse({ type: ContactDto })
	async create(@OrgId() orgId: string | undefined, @Body() body: CreateContactDto): Promise<ContactDto> {
		const c = await this.prisma.contact.create({ data: { organizationId: orgId!, ...body } });
		return {
			id: c.id,
			name: c.name ?? null,
			phone: c.phone ?? null,
			email: c.email ?? null,
			socialHandle: c.socialHandle ?? null,
			notes: c.notes ?? null,
			createdAt: c.createdAt.toISOString(),
		};
	}

	@Put(':id')
	@ApiOkResponse({ type: ContactDto })
	async update(
		@OrgId() orgId: string | undefined,
		@Param('id') id: string,
		@Body() body: UpdateContactDto
	): Promise<ContactDto> {
		const c = await this.prisma.contact.update({ where: { id }, data: body });
		return {
			id: c.id,
			name: c.name ?? null,
			phone: c.phone ?? null,
			email: c.email ?? null,
			socialHandle: c.socialHandle ?? null,
			notes: c.notes ?? null,
			createdAt: c.createdAt.toISOString(),
		};
	}
} 