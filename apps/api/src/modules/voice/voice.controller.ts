import { Body, Controller, Get, Header, Param, Post, Query, UseGuards, BadRequestException, Logger, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiParam, ApiTags, ApiExcludeEndpoint } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray } from 'class-validator';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { OrgId } from '../../common/decorators/org-id.decorator';
import { PrismaService } from '../../common/providers/prisma.service';
import { SecretsService } from '../../common/providers/secrets.service';
import { CallsService } from '../calls/calls.service';

// DTOs commented out to match main branch OpenAPI contract
// These endpoints use @Req() to avoid exposing request body schemas
/*
class ProvisionNumberDto {
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  friendlyName?: string;

  @IsOptional()
  @IsString()
  locationId?: string;

  @IsOptional()
  @IsString()
  label?: string;
}

class BulkProvisionDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  phoneNumbers?: string[];

  @IsOptional()
  @IsString()
  locationId?: string;

  @IsOptional()
  @IsString()
  label?: string;
}

class ConnectNumberDto {
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  friendlyName?: string;

  @IsOptional()
  @IsString()
  accountSid?: string;

  @IsOptional()
  @IsString()
  authToken?: string;

  @IsOptional()
  @IsString()
  locationId?: string;

  @IsOptional()
  @IsString()
  label?: string;
}
*/

@ApiTags('Voice')
@Controller('voice')
export class VoiceController {
	private readonly logger = new Logger(VoiceController.name);
	constructor(private readonly prisma: PrismaService, private readonly secrets: SecretsService, private readonly calls: CallsService) {}

	@Get('token')
	@ApiBearerAuth()
	@UseGuards(BearerAuthGuard)
	@ApiOkResponse({ description: 'Twilio Access Token for web/mobile clients' })
	async getToken(@OrgId() orgId: string | undefined) {
		let accountSid: string | undefined;
let apiKeySid: string | undefined;
		let apiKeySecret: string | undefined;
		let appSid: string | undefined;
		// Try per-org secrets first
		try {
			if (orgId) {
({ accountSid, apiKeySid, apiKeySecret, appSid } = await this.secrets.getTwilioSecretsForOrg(orgId));
			}
		} catch {
			// ignore and try global env fallback
		}
		// Fallback to global env secrets for quick testing
		accountSid = accountSid || process.env.TWILIO_ACCOUNT_SID;
		apiKeySid = apiKeySid || process.env.TWILIO_API_KEY;
apiKeySecret = apiKeySecret || process.env.TWILIO_API_SECRET;
		appSid = appSid || process.env.TWILIO_APP_SID;
		if (!accountSid || !apiKeySid || !apiKeySecret) {
			throw new BadRequestException('Twilio credentials not configured for this org or globally');
		}
		const AccessToken = (require('twilio')).jwt.AccessToken;
		const VoiceGrant = AccessToken.VoiceGrant;

		try {
			const grant = new VoiceGrant({
				...(appSid ? { outgoingApplicationSid: appSid } : {}),
			});
			const identity = orgId ? `org-${orgId}-user` : 'user';
			const token = new AccessToken(accountSid, apiKeySid, apiKeySecret, { identity, ttl: 3600 });
			token.addGrant(grant);
			return {
				token: token.toJwt(),
				identity,
				expires: new Date(Date.now() + 3600 * 1000).toISOString(),
			};
		} catch (err: any) {
			this.logger.error(`Failed to generate Twilio Voice token`, err?.stack || err?.message || String(err));
			throw new BadRequestException('Failed to generate Voice token. Please verify Twilio credentials.');
		}
	}

@Get('inbound-twiml')
	@Header('Content-Type', 'application/xml')
	async inboundTwiml(@Query('To') to?: string, @Query('From') from?: string, @Query('CallSid') callSid?: string): Promise<string> {
		// Resolve organization from the inbound dialed number (E.164)
		const isE164 = (v?: string) => typeof v === 'string' && /^\+[1-9]\d{7,19}$/.test(v);
		const mask = (v?: string) => (typeof v === 'string' && v.length > 5 ? v.slice(0, 3) + '***' + v.slice(-2) : v);
		if (!isE164(to)) {
			this.logger.warn(`inbound-twiml missing/invalid To`, { To: to });
			return '<Response><Say>We are unable to route your call at this time.</Say></Response>';
		}
		try {
			const channel = await this.prisma.channel.findFirst({ where: { type: 'voice', externalId: to! } });
			if (!channel) {
				this.logger.warn(`inbound-twiml no channel for number`, { To: mask(to) });
				return '<Response><Say>We are unable to route your call. Please try again later.</Say></Response>';
			}
			const orgId = channel.organizationId;
			const queue = `org-${orgId}-voice`;
			this.logger.debug(`inbound-twiml enqueue`, { orgId, To: mask(to), From: mask(from), queue });
			// Upsert a Call record as early as possible for accurate stats
			try {
				await this.calls.upsertFromTwilioWebhook({ CallSid: callSid, From: from, To: to, CallStatus: 'queued' });
			} catch (e: any) {
				this.logger.warn(`inbound-twiml upsert call failed (continuing)`, e?.message || String(e));
			}
			return (
				`<Response>` +
				`<Say>Please hold while we connect you.</Say>` +
				`<Enqueue waitUrl="https://api.convofi.com/v1/voice/queue-wait" waitUrlMethod="GET">${queue}</Enqueue>` +
				`</Response>`
			);
		} catch (err: any) {
			this.logger.error(`inbound-twiml failed`, err?.stack || err?.message || String(err));
			return '<Response><Say>We are experiencing difficulties. Please try again later.</Say></Response>';
		}
	}

	@Get('bridge-twiml')
	@Header('Content-Type', 'application/xml')
	bridgeTwiml(@OrgId() orgId: string | undefined): string {
		if (!orgId) {
			this.logger.warn(`bridge-twiml missing orgId`);
			return '<Response><Say>Organization is not configured for voice.</Say></Response>';
		}
		const queue = `org-${orgId}-voice`;
		return (
			`<Response>` +
			`<Dial record="record-from-answer">` +
			`<Queue>${queue}</Queue>` +
			`</Dial>` +
			`</Response>`
		);
	}


	// Dynamic outbound TwiML that dials a To=+E164 parameter
@Get('outbound-twiml')
@Header('Content-Type', 'application/xml')
async outboundTwiml(@OrgId() orgIdFromHeader: string | undefined, @Query('To') to?: string, @Query('From') from?: string, @Query('orgId') orgIdFromQuery?: string): Promise<string> {
		// Use orgId from header (frontend calls) or query param (Twilio calls)
		const orgId = orgIdFromHeader || orgIdFromQuery;
		
		// Basic E.164 validation (starts with + and digits, length 8-20)
		const isE164 = (v?: string) => typeof v === 'string' && /^\+[1-9]\d{7,19}$/.test(v);

		// Masking helper for logs
		const mask = (v?: string) => (typeof v === 'string' && v.length > 5 ? v.slice(0, 3) + '***' + v.slice(-2) : v);
		this.logger.debug(`outbound-twiml received`, { orgId: orgId || 'none', orgIdSource: orgIdFromHeader ? 'header' : (orgIdFromQuery ? 'query' : 'none'), To: mask(to), From: mask(from) });

		const toValid = isE164(to);

		// Resolve per-org callerId if available (used for outbound To dialing)
		let orgCallerId: string | undefined;
		try {
			if (orgId) {
				const { callerId } = await this.secrets.getTwilioSecretsForOrg(orgId);
				orgCallerId = callerId;
			}
		} catch (e: any) {
			this.logger.debug(`outbound-twiml could not load org callerId (ok to fallback)`, { orgId, err: e?.message || String(e) });
		}

		if (toValid) {
			// Outbound call flow
			const callerId = isE164(from) ? from : (isE164(orgCallerId) ? orgCallerId : process.env.TWILIO_CALLER_ID);
			if (!isE164(callerId)) {
				this.logger.warn(`outbound-twiml no valid callerId resolved`, { From: from, orgCallerId, hasEnv: Boolean(process.env.TWILIO_CALLER_ID) });
				return '<Response><Say>Caller ID not configured. Please set a valid From parameter or TWILIO_CALLER_ID.</Say></Response>';
			}
			this.logger.debug(`outbound-twiml action=dial_number`, { callerId: mask(callerId), To: mask(to) });
			return (
				`<Response>` +
				`<Dial callerId="${callerId}" record="record-from-answer"><Number>${to}</Number></Dial>` +
				`</Response>`
			);
		}

		// No valid To: join the organization's inbound queue (answering flow)
		if (!orgId) {
			this.logger.warn(`outbound-twiml missing orgId for queue bridge`);
			return '<Response><Say>Organization is not configured for voice.</Say></Response>';
		}
		const queue = `org-${orgId}-voice`;
		this.logger.debug(`outbound-twiml action=dial_queue`, { orgId, queue });
		return (
			`<Response>` +
			`<Dial record="record-from-answer"><Queue>${queue}</Queue></Dial>` +
			`</Response>`
		);
}

	@Get('queue-wait')
	@Header('Content-Type', 'application/xml')
	queueWait(): string {
		return (
			`<Response>` +
			`<Say>Thank you for calling. All agents are currently busy. Please stay on the line.</Say>` +
			`<Play>http://com.twilio.music.classical.s3.amazonaws.com/BusyStrings.wav</Play>` +
			`</Response>`
		);
	}

	@Post('queue-wait')
	@Header('Content-Type', 'application/xml')
	queueWaitPost(): string {
		// Twilio may POST to waitUrl; return the same XML as GET
		return this.queueWait();
	}
}

// Organization-scoped phone provisioning endpoints
@ApiTags('Phone Provisioning')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard)
@Controller('orgs/:orgId/channels/phone')
export class PhoneProvisioningController {
	constructor(private readonly prisma: PrismaService) {}

	// List existing phone channels for an organization
	@Get()
	@ApiParam({ name: 'orgId', description: 'Organization ID' })
	@ApiOkResponse({ description: 'List phone channels (voice and sms) for the organization' })
	async listNumbers(
		@Param('orgId') orgId: string,
		@Query('type') type?: 'voice' | 'sms',
		@Query('status') status: 'active' | 'inactive' | 'all' = 'active'
	) {
		const where: any = { organizationId: orgId };
		if (type) where.type = type;
		if (status !== 'all') where.status = status;
		const channels = await this.prisma.channel.findMany({ where, orderBy: [{ type: 'asc' }, { externalId: 'asc' }] });
		return { items: channels };
	}

	@Get('available')
	@ApiParam({ name: 'orgId', description: 'Organization ID' })
	@ApiOkResponse({ description: 'Available phone numbers for provisioning' })
	async getAvailableNumbers(
		@Param('orgId') orgId: string,
		@Query('areaCode') areaCode?: string,
		@Query('contains') contains?: string,
		@Query('limit') limit: string = '10'
	) {
		// TODO: Implement real Twilio AvailablePhoneNumbers API call
		const mockNumbers = [
			{
				phoneNumber: '+15551234567',
				friendlyName: '(555) 123-4567',
				locality: 'San Francisco',
				region: 'CA',
				postalCode: '94102',
				capabilities: {
					voice: true,
					sms: true,
					mms: false,
				},
				monthlyPrice: '1.00',
				currency: 'USD',
			},
			{
				phoneNumber: '+15559876543',
				friendlyName: '(555) 987-6543',
				locality: 'San Francisco',
				region: 'CA',
				postalCode: '94103',
				capabilities: {
					voice: true,
					sms: true,
					mms: true,
				},
				monthlyPrice: '1.00',
				currency: 'USD',
			},
		];

		return {
			numbers: mockNumbers.slice(0, parseInt(limit, 10)),
			filters: {
				areaCode,
				contains,
			},
		};
	}

@Post('provision')
  @ApiParam({ name: 'orgId', description: 'Organization ID' })
  @ApiOkResponse({ description: 'Provision a new phone number' })
  async provisionNumber(
    @Param('orgId') orgId: string,
    @Req() req: any
  ) {
    const body = req.body || {};
    if (!body.phoneNumber) {
      throw new BadRequestException('phoneNumber is required');
    }
    // Idempotent upsert for both voice and sms to avoid unique conflicts on retries/partial state
    const voice = await this.prisma.channel.upsert({
    where: { organizationId_type_externalId: { organizationId: orgId, type: 'voice', externalId: body.phoneNumber } },
    update: {
      status: 'active',
      label: body.label || body.friendlyName || undefined,
      locationId: body.locationId || undefined,
    },
    create: {
      organizationId: orgId,
      type: 'voice',
      externalId: body.phoneNumber,
      label: body.label || body.friendlyName || undefined,
      locationId: body.locationId || undefined,
      status: 'active',
    },
  });

  await this.prisma.channel.upsert({
    where: { organizationId_type_externalId: { organizationId: orgId, type: 'sms', externalId: body.phoneNumber } },
    update: {
      status: 'active',
      label: body.label || body.friendlyName || undefined,
      locationId: body.locationId || undefined,
    },
    create: {
      organizationId: orgId,
      type: 'sms',
      externalId: body.phoneNumber,
      label: body.label || body.friendlyName || undefined,
      locationId: body.locationId || undefined,
      status: 'active',
    },
  });

  return {
    phoneNumber: body.phoneNumber,
    friendlyName: body.friendlyName || body.phoneNumber,
    status: 'provisioned',
    capabilities: { voice: true, sms: true, mms: false },
    channelId: voice.id,
  };
}

	// Bulk provision multiple phone numbers (e.g., after Twilio purchase or porting completes)
@Post('bulk-provision')
  @ApiParam({ name: 'orgId', description: 'Organization ID' })
  @ApiOkResponse({ description: 'Provision multiple phone numbers' })
  async bulkProvision(
    @Param('orgId') orgId: string,
    @Req() req: any
  ) {
    const body = req.body || {};
    const numbers = Array.isArray(body.phoneNumbers) ? body.phoneNumbers : [];
	if (!numbers.length) throw new BadRequestException('phoneNumbers array required');
	const created: any[] = [];
	for (const n of numbers) {
		const voice = await this.prisma.channel.upsert({
			where: { organizationId_type_externalId: { organizationId: orgId, type: 'voice', externalId: n } },
			update: { status: 'active', label: body.label || undefined, locationId: body.locationId || undefined },
			create: { organizationId: orgId, type: 'voice', externalId: n, status: 'active', label: body.label || undefined, locationId: body.locationId || undefined },
			select: { id: true, type: true, externalId: true },
		});
		const sms = await this.prisma.channel.upsert({
			where: { organizationId_type_externalId: { organizationId: orgId, type: 'sms', externalId: n } },
			update: { status: 'active', label: body.label || undefined, locationId: body.locationId || undefined },
			create: { organizationId: orgId, type: 'sms', externalId: n, status: 'active', label: body.label || undefined, locationId: body.locationId || undefined },
			select: { id: true, type: true, externalId: true },
		});
		created.push({ phoneNumber: n, channels: [voice, sms] });
	}
	return { items: created };
}

@Post('connect')
  @ApiParam({ name: 'orgId', description: 'Organization ID' })
  @ApiOkResponse({ description: 'Connect existing phone number with BYO credentials' })
  async connectNumber(
    @Param('orgId') orgId: string,
    @Req() req: any
  ) {
    const body = req.body || {};
	if (!body.phoneNumber) {
		throw new BadRequestException('phoneNumber is required');
	}
	// TODO: Validate the provided Twilio credentials
	// Store credentials securely in AWS Secrets Manager
	const credentialsRef = `twilio-${orgId}-${body.phoneNumber.replace('+', '')}`;

	// Create channel record for the connected number
	const channel = await this.prisma.channel.create({
		data: {
			organizationId: orgId,
			type: 'voice',
			externalId: body.phoneNumber,
			credentialsRef,
			label: body.label || body.friendlyName,
			locationId: body.locationId || undefined,
			status: 'active',
		},
	});

	// Also create an SMS channel for the same number
	await this.prisma.channel.create({
		data: {
			organizationId: orgId,
			type: 'sms',
			externalId: body.phoneNumber,
			credentialsRef,
			label: body.label || body.friendlyName,
			locationId: body.locationId || undefined,
			status: 'active',
		},
	});

	return {
		phoneNumber: body.phoneNumber,
		friendlyName: body.friendlyName || body.phoneNumber,
		status: 'connected',
		credentialsRef,
		channelId: channel.id,
	};
}
}

@ApiTags('Calls')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard)
@Controller('calls')
export class CallsController {
	constructor(private readonly prisma: PrismaService) {}

	@Post(':sid/claim')
	@ApiOkResponse({ description: 'Claim a call' })
async claim(@Param('sid') sid: string, @OrgId() orgId: string | undefined, @Req() req: any) {
		if (!orgId) return { ok: false, error: 'ORG_REQUIRED' } as any;
		// Resolve current userId from auth payload (Cognito sub or email)
		const sub = (req?.user?.sub as string | undefined) || (req?.user?.username as string | undefined);
		const email = (req?.user?.email as string | undefined)?.toLowerCase();
		const user = await this.prisma.user.findFirst({
			where: { OR: [sub ? { cognitoSub: sub } : undefined, email ? { email } : undefined].filter(Boolean) as any },
			select: { id: true },
		});
		if (!user) return { ok: false, error: 'USER_NOT_FOUND' } as any;
		const { CallsService } = await import('../calls/calls.service');
		const svc = new CallsService(this.prisma as any);
		const updated = await svc.claimCall(orgId, sid, user.id);
		return { ok: true, call: { id: updated.id, state: updated.state, claimedByUserId: updated.claimedByUserId } };
	}

	@Post(':sid/answer')
	@ApiOkResponse({ description: 'Answer a call' })
async answer(@Param('sid') sid: string, @OrgId() orgId: string | undefined, @Req() req: any) {
		if (!orgId) return { ok: false, error: 'ORG_REQUIRED' } as any;
		const sub = (req?.user?.sub as string | undefined) || (req?.user?.username as string | undefined);
		const email = (req?.user?.email as string | undefined)?.toLowerCase();
		const user = await this.prisma.user.findFirst({
			where: { OR: [sub ? { cognitoSub: sub } : undefined, email ? { email } : undefined].filter(Boolean) as any },
			select: { id: true },
		});
		if (!user) return { ok: false, error: 'USER_NOT_FOUND' } as any;
		const { CallsService } = await import('../calls/calls.service');
		const svc = new CallsService(this.prisma as any);
		const updated = await svc.answerCall(orgId, sid, user.id);
		return { ok: true, call: { id: updated.id, state: updated.state, answeredByUserId: updated.answeredByUserId } };
	}

	@Post(':sid/release')
	@ApiOkResponse({ description: 'Release a claim' })
async release(@Param('sid') sid: string, @OrgId() orgId: string | undefined, @Req() req: any) {
		if (!orgId) return { ok: false, error: 'ORG_REQUIRED' } as any;
		const sub = (req?.user?.sub as string | undefined) || (req?.user?.username as string | undefined);
		const email = (req?.user?.email as string | undefined)?.toLowerCase();
		const user = await this.prisma.user.findFirst({
			where: { OR: [sub ? { cognitoSub: sub } : undefined, email ? { email } : undefined].filter(Boolean) as any },
			select: { id: true },
		});
		if (!user) return { ok: false, error: 'USER_NOT_FOUND' } as any;
		const { CallsService } = await import('../calls/calls.service');
		const svc = new CallsService(this.prisma as any);
		const updated = await svc.releaseCall(orgId, sid, user.id);
		return { ok: true, call: { id: updated.id, state: updated.state } };
	}
}
