import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { OrgAccessGuard } from '../../common/guards/org-access.guard';import { OrgId } from '../../common/decorators/org-id.decorator';

@ApiTags('Media')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('media')
export class MediaController {
  @Get('recordings/:recordingSid/url')
  @ApiParam({ name: 'recordingSid' })
  @ApiOkResponse({ description: 'Pre-signed URL for a recording' })
  async getRecordingUrl(
    @OrgId() orgId: string | undefined,
    @Param('recordingSid') recordingSid: string
  ): Promise<{ url: string }> {
    // TODO: locate recording by SID within org, sign, return
    return { url: `https://convofi-recordings.s3.amazonaws.com/recordings/${encodeURIComponent(recordingSid)}.mp3?X-Amz-Expires=3600&X-Amz-Signature=placeholder` };
  }

  @Get('voicemails/:voicemailSid/url')
  @ApiParam({ name: 'voicemailSid' })
  @ApiOkResponse({ description: 'Pre-signed URL for a voicemail' })
  async getVoicemailUrl(
    @OrgId() orgId: string | undefined,
    @Param('voicemailSid') voicemailSid: string
  ): Promise<{ url: string }> {
    // TODO: locate voicemail by SID within org, sign, return
    return { url: `https://convofi-recordings.s3.amazonaws.com/voicemail/${encodeURIComponent(voicemailSid)}.mp3?X-Amz-Expires=3600&X-Amz-Signature=placeholder` };
  }
}

