import { Controller, Get, Param, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { OrgAccessGuard } from '../../common/guards/org-access.guard';import { OrgId } from '../../common/decorators/org-id.decorator';
import { CursorPaginationQueryDto, CursorPageResponse } from '../../common/dtos/pagination.dto';
import { PrismaService } from '../../common/providers/prisma.service';
import { VoicemailDto } from './dto/voicemail.dto';
import type { Voicemail as PrismaVoicemail } from '@prisma/client';
import { decodeTimeCursor, encodeTimeCursor } from '../../common/utils/cursor';

@ApiTags('Voicemails')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('voicemails')
export class VoicemailsController {
	constructor(private readonly prisma: PrismaService) {}

	@Get()
	@ApiOkResponse({ type: VoicemailDto, isArray: true })
async list(
		@OrgId() orgId: string | undefined,
		@Query() q: CursorPaginationQueryDto,
		@Query('contactId') contactId?: string,
	): Promise<CursorPageResponse<VoicemailDto>> {
		const limit = q.limit ?? 50;
		
		// Build where clause with cursor-based pagination
const where: any = { organizationId: orgId, ...(contactId ? { contactId } : {}) };
		if (q.cursor) {
			const cursorDate = decodeTimeCursor(q.cursor);
			if (cursorDate) {
				where.createdAt = { lt: cursorDate };
			}
		}

		const items = await this.prisma.voicemail.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			take: limit + 1, // Take one extra to determine if there's a next page
		});

		// Generate next cursor if there are more items
		const hasNextPage = items.length > limit;
		const voicemails = hasNextPage ? items.slice(0, -1) : items;
		const nextCursor = hasNextPage && voicemails.length > 0 
			? encodeTimeCursor(voicemails[voicemails.length - 1].createdAt)
			: null;

		return {
			nextCursor,
			items: voicemails.map((v: PrismaVoicemail) => ({
				id: v.id,
				callId: v.callId,
				contactId: v.contactId,
				channelId: v.channelId,
				recordingUrl: this.generatePreSignedUrl(v.recordingUrl),
				transcription: v.transcription,
				durationSec: v.durationSec,
				isListened: v.isListened,
				createdAt: v.createdAt.toISOString(),
			})),
		};
	}

	@Get(':id/media-url')
	@ApiParam({ name: 'id', description: 'Voicemail ID' })
	@ApiOkResponse({ description: 'Pre-signed media URL for voicemail' })
	async getMediaUrl(
		@OrgId() orgId: string | undefined,
		@Param('id') id: string
	): Promise<{ url: string }> {
		// TODO: lookup voicemail, derive S3 key, sign and return
		return { url: `https://convofi-recordings.s3.amazonaws.com/voicemail/${encodeURIComponent(id)}.mp3?X-Amz-Expires=3600&X-Amz-Signature=placeholder` };
	}

	@Get(':id')
	@ApiParam({ name: 'id', description: 'Voicemail ID' })
	@ApiOkResponse({ type: VoicemailDto })
	async getById(
		@OrgId() orgId: string | undefined,
		@Param('id') id: string
	): Promise<VoicemailDto> {
		const voicemail = await this.prisma.voicemail.findUnique({
			where: {
				id,
				organizationId: orgId!,
			},
		});

		if (!voicemail) {
			throw new Error('Voicemail not found');
		}

		return {
			id: voicemail.id,
			callId: voicemail.callId,
			contactId: voicemail.contactId,
			channelId: voicemail.channelId,
			recordingUrl: this.generatePreSignedUrl(voicemail.recordingUrl),
			transcription: voicemail.transcription,
			durationSec: voicemail.durationSec,
			isListened: voicemail.isListened,
			createdAt: voicemail.createdAt.toISOString(),
		};
	}

	@Put(':id/mark-listened')
	@ApiParam({ name: 'id', description: 'Voicemail ID' })
	@ApiOkResponse({ type: VoicemailDto })
	async markListened(
		@OrgId() orgId: string | undefined,
		@Param('id') id: string
	): Promise<VoicemailDto> {
		const voicemail = await this.prisma.voicemail.update({
			where: {
				id,
				organizationId: orgId!,
			},
			data: {
				isListened: true,
			},
		});

		return {
			id: voicemail.id,
			callId: voicemail.callId,
			contactId: voicemail.contactId,
			channelId: voicemail.channelId,
			recordingUrl: this.generatePreSignedUrl(voicemail.recordingUrl),
			transcription: voicemail.transcription,
			durationSec: voicemail.durationSec,
			isListened: voicemail.isListened,
			createdAt: voicemail.createdAt.toISOString(),
		};
	}

	private generatePreSignedUrl(s3Key: string): string {
		// TODO: Implement actual S3 pre-signed URL generation
		// For now, return the key as a placeholder URL
		if (s3Key.startsWith('http')) {
			return s3Key; // Already a full URL
		}
		return `https://convofi-recordings.s3.amazonaws.com/${s3Key}?X-Amz-Expires=3600&X-Amz-SignedHeaders=host&X-Amz-Signature=placeholder`;
	}
} 