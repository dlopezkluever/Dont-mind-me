import { Body, Controller, Headers, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import twilio from 'twilio';
import { PrismaService } from '../../common/providers/prisma.service';
import { CallsService } from '../calls/calls.service';

function validateSignature(sig: string | undefined, url: string, params: Record<string, any>, authToken: string) {
  if (!sig) throw new UnauthorizedException({ code: 'UNAUTHORIZED', message: 'Missing Twilio signature' });
  const valid = twilio.validateRequest(authToken, sig, url, params);
  if (!valid) throw new UnauthorizedException({ code: 'UNAUTHORIZED', message: 'Invalid Twilio signature' });
}

@ApiTags('Webhooks: Twilio')
@Controller('webhooks/twilio')
export class TwilioWebhooksController {
  constructor(private readonly prisma: PrismaService, private readonly calls: CallsService) {}

  @Post('voice')
  @HttpCode(200)
  async voice(@Headers('x-twilio-signature') sig: string, @Body() body: any) {
    validateSignature(sig, process.env.PUBLIC_WEBHOOK_BASE + '/v1/webhooks/twilio/voice', body, process.env.TWILIO_AUTH_TOKEN!);
    try {
      await this.calls.upsertFromTwilioWebhook(body);
    } catch (e: any) {
      // Log and still 200 to avoid retries; rely on DLQ/backoff when queueing is added
      console.error('twilio.voice webhook error', e?.stack || e?.message || String(e));
    }
    return { ok: true };
  }

  @Post('sms')
  @HttpCode(200)
  sms(@Headers('x-twilio-signature') sig: string, @Body() body: any) {
    validateSignature(sig, process.env.PUBLIC_WEBHOOK_BASE + '/v1/webhooks/twilio/sms', body, process.env.TWILIO_AUTH_TOKEN!);
    return { ok: true };
  }

  @Post('status')
  @HttpCode(200)
  async status(@Headers('x-twilio-signature') sig: string, @Body() body: any) {
    validateSignature(sig, process.env.PUBLIC_WEBHOOK_BASE + '/v1/webhooks/twilio/status', body, process.env.TWILIO_AUTH_TOKEN!);
    try {
      await this.calls.updateStatusFromTwilio(body);
    } catch (e: any) {
      console.error('twilio.status webhook error', e?.stack || e?.message || String(e));
    }
    return { ok: true };
  }
} 