import { Controller, Get, HttpCode, Post, Delete, Patch, UseGuards, Body, BadRequestException } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags, ApiBody } from '@nestjs/swagger';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { OrgAccessGuard } from '../../common/guards/org-access.guard';import { OrgId } from '../../common/decorators/org-id.decorator';
import { PrismaService } from '../../common/providers/prisma.service';

@ApiTags('Billing')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('billing')
export class BillingController {
	constructor(private readonly prisma: PrismaService) {}

	@Get('subscription')
	@ApiOkResponse({ description: 'Returns subscription info' })
	async subscription(@OrgId() orgId: string | undefined) {
		// TODO: Implement real subscription fetching from Stripe
		const subscription = await this.prisma.billingSubscription.findUnique({
			where: { organizationId: orgId! },
			include: { plan: true },
		});

		if (!subscription) {
			return { plan: null, status: 'none' };
		}

		return {
			plan: subscription.plan?.name || 'unknown',
			status: subscription.status,
			currentPeriodStart: subscription.currentPeriodStart,
			currentPeriodEnd: subscription.currentPeriodEnd,
		};
	}

	@Get('portal')
	@ApiOkResponse({ description: 'Stripe portal URL' })
	portal() {
		// TODO: Generate real Stripe portal session
		return { url: 'https://billing.stripe.com/p/session_placeholder' };
	}

	@Post('checkout-session')
	@HttpCode(200)
	@ApiOkResponse({ description: 'Creates a new checkout session' })
	checkout() {
		// TODO: Create real Stripe checkout session
		return { sessionId: 'cs_test_placeholder' };
	}

	@Delete('subscription')
	@ApiOkResponse({ description: 'Cancel the organization subscription' })
	async cancelSubscription(@OrgId() orgId: string | undefined) {
		if (!orgId) {
			throw new BadRequestException('Organization ID required');
		}

		const subscription = await this.prisma.billingSubscription.findUnique({
			where: { organizationId: orgId },
		});

		if (!subscription) {
			throw new BadRequestException('No active subscription found');
		}

		// TODO: Implement actual Stripe subscription cancellation
		// For now, update the local subscription status
		const updated = await this.prisma.billingSubscription.update({
			where: { organizationId: orgId },
			data: {
				status: 'canceled',
				canceledAt: new Date(),
			},
			include: { plan: true },
		});

		return {
			status: 'canceled',
			canceledAt: updated.canceledAt,
			message: 'Subscription canceled successfully',
		};
	}

	@Patch('subscription')
	@ApiOkResponse({ description: 'Update subscription plan (downgrade/upgrade)' })
	@ApiBody({
		schema: {
			type: 'object',
			properties: {
				planId: { type: 'string', description: 'New plan ID' },
			},
			required: ['planId'],
		},
	})
	async updateSubscription(@OrgId() orgId: string | undefined, @Body() body: { planId: string }) {
		if (!orgId) {
			throw new BadRequestException('Organization ID required');
		}

		if (!body.planId) {
			throw new BadRequestException('Plan ID is required');
		}

		const subscription = await this.prisma.billingSubscription.findUnique({
			where: { organizationId: orgId },
		});

		if (!subscription) {
			throw new BadRequestException('No active subscription found');
		}

		// Verify the new plan exists
		const newPlan = await this.prisma.plan.findUnique({
			where: { id: body.planId },
		});

		if (!newPlan) {
			throw new BadRequestException('Invalid plan ID');
		}

		// TODO: Implement actual Stripe subscription update
		// For now, update the local subscription plan
		const updated = await this.prisma.billingSubscription.update({
			where: { organizationId: orgId },
			data: {
				planId: body.planId,
				updatedAt: new Date(),
			},
			include: { plan: true },
		});

		return {
			plan: updated.plan?.name || 'unknown',
			status: updated.status,
			message: 'Subscription updated successfully',
		};
	}
}

// Add metrics controller as a separate class
@ApiTags('Metrics')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard, OrgAccessGuard)
@Controller('orgs/me/metrics')
export class MetricsController {
	constructor(private readonly prisma: PrismaService) {}

	@Get()
	@ApiOkResponse({ description: 'Organization dashboard metrics' })
	async getMetrics(@OrgId() orgId: string | undefined) {
		const thirtyDaysAgo = new Date();
		thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

		// Parallel queries for better performance
		const [
			totalContacts,
			totalMessages,
			totalCalls,
			recentMessages,
			recentCalls,
			activeChannels,
			pendingCalls,
			completedCallsThisMonth,
			avgCallDuration,
		] = await Promise.all([
			this.prisma.contact.count({
				where: { organizationId: orgId! },
			}),
			this.prisma.message.count({
				where: { organizationId: orgId! },
			}),
			this.prisma.call.count({
				where: { organizationId: orgId! },
			}),
			this.prisma.message.count({
				where: {
					organizationId: orgId!,
					createdAt: { gte: thirtyDaysAgo },
				},
			}),
			this.prisma.call.count({
				where: {
					organizationId: orgId!,
					createdAt: { gte: thirtyDaysAgo },
				},
			}),
			this.prisma.channel.count({
				where: {
					organizationId: orgId!,
					status: 'active',
				},
			}),
			this.prisma.call.count({
				where: {
					organizationId: orgId!,
					state: { in: ['queued', 'ringing'] },
				},
			}),
			this.prisma.call.count({
				where: {
					organizationId: orgId!,
					state: 'completed',
					createdAt: { gte: thirtyDaysAgo },
				},
			}),
			this.prisma.call.aggregate({
				where: {
					organizationId: orgId!,
					state: 'completed',
					durationSec: { not: null },
				},
				_avg: { durationSec: true },
			}),
		]);

		return {
			contacts: {
				total: totalContacts,
			},
			messages: {
				total: totalMessages,
				last30Days: recentMessages,
			},
			calls: {
				total: totalCalls,
				last30Days: recentCalls,
				pending: pendingCalls,
				completedThisMonth: completedCallsThisMonth,
				avgDurationSec: Math.round(avgCallDuration._avg.durationSec || 0),
			},
			channels: {
				active: activeChannels,
			},
		};
	}
} 