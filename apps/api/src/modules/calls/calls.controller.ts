import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { OrgAccessGuard } from '../../common/guards/org-access.guard';
import { OrgId } from '../../common/decorators/org-id.decorator';
import { CursorPaginationQueryDto, CursorPageResponse } from '../../common/dtos/pagination.dto';
import { PrismaService } from '../../common/providers/prisma.service';
import { CallDetailDto, CallListItemDto } from './dto/calls.dto';

@ApiTags('Calls')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('calls')
export class CallsBrowseController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOkResponse({ type: CallListItemDto, isArray: true })
  async list(
    @OrgId() orgId: string | undefined,
    @Query() q: CursorPaginationQueryDto
  ): Promise<CursorPageResponse<CallListItemDto>> {
    const limit = q.limit ?? 50;

    // For now, mock with minimal fields from a future calls table
    // Replace with real Prisma query when schema exists
    const items: CallDetailDto[] = [];
    // TODO: query DB ordered by startedAt desc then id, using q.cursor

    return {
      items: items.slice(0, limit).map(({ transcription, recordingSid, voicemailSid, ...rest }) => ({
        ...rest,
        hasRecording: !!recordingSid || rest.hasRecording,
        hasVoicemail: !!voicemailSid || rest.hasVoicemail,
      })),
      nextCursor: null,
    };
  }

  @Get(':id')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: CallDetailDto })
  async getById(
    @OrgId() orgId: string | undefined,
    @Param('id') id: string
  ): Promise<CallDetailDto> {
    // TODO: Replace with real Prisma lookup
    throw new Error('Not implemented yet');
  }

  @Get(':id/recording-url')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ description: 'Pre-signed URL for call recording' })
  async getRecordingUrl(
    @OrgId() orgId: string | undefined,
    @Param('id') id: string
  ): Promise<{ url: string }> {
    // TODO: Compute pre-signed S3 URL for a recording linked to this call
    return { url: `https://media.mock/recordings/${encodeURIComponent(id)}.mp3` };
  }

  @Get(':id/voicemail-url')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ description: 'Pre-signed URL for voicemail linked to call' })
  async getVoicemailUrl(
    @OrgId() orgId: string | undefined,
    @Param('id') id: string
  ): Promise<{ url: string }> {
    // TODO: Compute pre-signed S3 URL for a voicemail linked to this call
    return { url: `https://media.mock/voicemail/${encodeURIComponent(id)}.mp3` };
  }
}

