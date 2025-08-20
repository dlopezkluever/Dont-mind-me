import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/providers/prisma.service';
import { RealtimeController } from '../realtime/realtime.controller';

// Minimal mapping from Twilio CallStatus to our CallState
const statusMap: Record<string, 'queued' | 'ringing' | 'in_progress' | 'completed' | 'missed' | 'failed'> = {
  queued: 'queued',
  ringing: 'ringing',
  'in-progress': 'in_progress',
  completed: 'completed',
  busy: 'failed',
  failed: 'failed',
  'no-answer': 'missed',
  canceled: 'failed',
};

function isE164(v?: string) {
  return typeof v === 'string' && /^\+[1-9]\d{7,19}$/.test(v);
}

function mask(v?: string) {
  return typeof v === 'string' && v.length > 5 ? v.slice(0, 3) + '***' + v.slice(-2) : v;
}

@Injectable()
export class CallsService {
  private readonly logger = new Logger(CallsService.name);
  constructor(private readonly prisma: PrismaService) {}

  async upsertFromTwilioWebhook(payload: any) {
    const callSid: string | undefined = payload.CallSid || payload.CallSidSid || payload.callSid;
    const from: string | undefined = payload.From || payload.from;
    const to: string | undefined = payload.To || payload.to;
    const status: string | undefined = payload.CallStatus || payload.CallStatusStatus || payload.CallStatusEvent || payload.CallStatusCallback || payload.CallStatusType || payload.CallStatusName || payload.CallStatusState || payload.CallStatusUpdate || payload.CallStatusWebhook || payload.CallStatusNotification || payload.CallStatusResponse || payload.CallStatusReq || payload.CallStatusRes || payload.CallStatusVar || payload.CallStatusVal || payload.CallStatus; // Be liberal; Twilio uses CallStatus

    if (!callSid) throw new Error('Missing CallSid');
    if (!isE164(to)) throw new Error('Missing or invalid To in webhook');

    // Resolve org by channel (To number)
    const channel = await this.prisma.channel.findFirst({ where: { type: 'voice', externalId: to } });
    if (!channel) throw new Error(`No voice channel for To=${to}`);
    const organizationId = channel.organizationId;

    // Upsert contact by From
    let contactId: string;
    if (isE164(from)) {
      const existing = await this.prisma.contact.findFirst({ where: { organizationId, phone: from } });
      if (existing) contactId = existing.id;
      else {
        const created = await this.prisma.contact.create({ data: { organizationId, phone: from, name: '' } });
        contactId = created.id;
      }
    } else {
      // Create a placeholder contact record if needed
      const created = await this.prisma.contact.create({ data: { organizationId, name: 'Unknown Caller' } });
      contactId = created.id;
    }

    const mapped = status ? statusMap[status] : undefined;

    const call = await this.prisma.call.upsert({
      where: { organizationId_externalId: { organizationId, externalId: callSid } },
      create: {
        organizationId,
        contactId,
        channelId: channel.id,
        fromNumber: from,
        toNumber: to,
        direction: 'INBOUND',
        state: mapped || 'queued',
        queue: `org-${organizationId}-voice`,
        externalId: callSid,
        metadata: payload ? (payload as any) : undefined,
      },
      update: {
        contactId,
        channelId: channel.id,
        fromNumber: from,
        toNumber: to,
        state: mapped || undefined,
        metadata: payload ? (payload as any) : undefined,
      },
    });

    // Emit events
    if (!mapped || mapped === 'queued' || mapped === 'ringing') {
      RealtimeController.publish(organizationId, 'incoming_call', { orgId: organizationId, callId: call.id, callSid, from: mask(from), to: mask(to), state: call.state });
    } else {
      RealtimeController.publish(organizationId, 'call_updated', { orgId: organizationId, callId: call.id, callSid, state: call.state });
    }

    return call;
  }

  async updateStatusFromTwilio(payload: any) {
    const callSid: string | undefined = payload.CallSid || payload.callSid;
    const status: string | undefined = payload.CallStatus || payload.CallStatusEvent || payload.CallStatusName || payload.CallStatus;
    if (!callSid) throw new Error('Missing CallSid');

    // Find by externalId across orgs (unique with org), so find first then scope
    const call = await this.prisma.call.findFirst({ where: { externalId: callSid } });
    if (!call) {
      this.logger.warn(`Status for unknown callSid`, { callSid });
      return null;
    }

    const mapped = status ? statusMap[status] : undefined;
    let endedAt: Date | undefined;
    if (mapped === 'completed' || mapped === 'missed' || mapped === 'failed') {
      endedAt = new Date();
    }

    const updated = await this.prisma.call.update({
      where: { id: call.id },
      data: {
        state: mapped || call.state,
        endedAt: endedAt || undefined,
      },
    });

    RealtimeController.publish(updated.organizationId, mapped === 'completed' || mapped === 'missed' || mapped === 'failed' ? 'call_ended' : 'call_updated', {
      orgId: updated.organizationId,
      callId: updated.id,
      callSid,
      state: updated.state,
    });

    return updated;
  }

  // Claims
  async claimCall(orgId: string, callKey: string, userId: string) {
    const call = await this.findByIdOrSid(orgId, callKey);
    if (!call) throw new Error('Call not found');

    if (call.claimedByUserId && call.claimedByUserId !== userId) {
      // Simple TTL check: allow re-claim if claimedAt older than 2 minutes
      const ttlMs = 2 * 60 * 1000;
      if (call.claimedAt && Date.now() - new Date(call.claimedAt).getTime() < ttlMs) {
        throw new Error('Call is already claimed');
      }
    }

    const updated = await this.prisma.call.update({
      where: { id: call.id },
      data: { claimedByUserId: userId, claimedAt: new Date(), state: call.state === 'queued' ? 'ringing' : call.state },
    });

    RealtimeController.publish(orgId, 'call_updated', { orgId, callId: updated.id, callSid: updated.externalId, state: updated.state, claimedByUserId: userId });
    return updated;
  }

  async answerCall(orgId: string, callKey: string, userId: string) {
    const call = await this.findByIdOrSid(orgId, callKey);
    if (!call) throw new Error('Call not found');

    const updated = await this.prisma.call.update({
      where: { id: call.id },
      data: { answeredByUserId: userId, answeredAt: new Date(), state: 'in_progress' },
    });

    RealtimeController.publish(orgId, 'call_updated', { orgId, callId: updated.id, callSid: updated.externalId, state: updated.state, answeredByUserId: userId });
    return updated;
  }

  async releaseCall(orgId: string, callKey: string, userId: string) {
    const call = await this.findByIdOrSid(orgId, callKey);
    if (!call) throw new Error('Call not found');

    const updated = await this.prisma.call.update({
      where: { id: call.id },
      data: { claimedByUserId: null, claimedAt: null },
    });

    RealtimeController.publish(orgId, 'call_updated', { orgId, callId: updated.id, callSid: updated.externalId, state: updated.state, releasedByUserId: userId });
    return updated;
  }

  private async findByIdOrSid(orgId: string, key: string) {
    let call = await this.prisma.call.findFirst({ where: { organizationId: orgId, id: key } });
    if (call) return call;
    call = await this.prisma.call.findFirst({ where: { organizationId: orgId, externalId: key } });
    return call;
  }
}

